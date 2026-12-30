var API_BASE = "https://api.mangadex.org";
var WEB_BASE = "https://mangadex.org";
var CDN_BASE = "https://uploads.mangadex.org";

function apiHeaders() {
    return {
        "Accept": "application/json",
        "User-Agent": "TangCongCac/1.0"
    };
}

function apiGet(url) {
    return fetch(url, { headers: apiHeaders(), timeout: 15000 });
}

function selectedLanguages() {
    var choice = typeof LANG !== "undefined" ? String(LANG) : "Tiếng Việt (vi)";
    if (choice.indexOf("(en)") >= 0) return ["en"];
    if (choice.indexOf("Việt + Anh") >= 0) return ["vi", "en"];
    if (choice.indexOf("Tất cả") >= 0) return [];
    return ["vi"];
}

function contentRatingsQuery() {
    var list = ["safe", "suggestive", "erotica"];
    if (typeof SHOW_NSFW !== "undefined" && SHOW_NSFW === "true") {
        list.push("pornographic");
    }
    return list.map(function (r) { return "contentRating[]=" + r; }).join("&");
}

function langQuery(langs) {
    if (!langs || langs.length === 0) return "";
    return langs.map(function (l) { return "availableTranslatedLanguage[]=" + encodeURIComponent(l); }).join("&");
}

function pickLocalized(obj, preferLangs) {
    if (!obj || typeof obj !== "object") return "";
    var order = (preferLangs || ["vi", "en", "ja-ro", "ja"]).concat(["en", "ja-ro", "ja"]);
    for (var i = 0; i < order.length; i++) {
        var k = order[i];
        if (obj[k]) return String(obj[k]);
    }
    var keys = Object.keys(obj);
    return keys.length > 0 ? String(obj[keys[0]]) : "";
}

function pickTitle(attr) {
    if (!attr) return "";
    if (attr.title && attr.title.vi) return String(attr.title.vi);
    if (Array.isArray(attr.altTitles)) {
        for (var i = 0; i < attr.altTitles.length; i++) {
            if (attr.altTitles[i] && attr.altTitles[i].vi) return String(attr.altTitles[i].vi);
        }
    }
    return pickLocalized(attr.title, ["vi", "en", "ja-ro", "ja"]);
}

function pickCover(manga) {
    var rels = manga && manga.relationships ? manga.relationships : [];
    for (var i = 0; i < rels.length; i++) {
        if (rels[i].type === "cover_art" && rels[i].attributes && rels[i].attributes.fileName) {
            return CDN_BASE + "/covers/" + manga.id + "/" + rels[i].attributes.fileName + ".512.jpg";
        }
    }
    return "";
}

function mapMangaList(json) {
    var list = (json && json.data) ? json.data : [];
    var items = [];
    for (var i = 0; i < list.length; i++) {
        var m = list[i];
        var attr = m.attributes || {};
        var name = pickTitle(attr);
        if (!name) continue;
        var statusMap = {
            "ongoing": "Đang tiến hành",
            "completed": "Hoàn thành",
            "hiatus": "Tạm ngưng",
            "cancelled": "Đã huỷ"
        };
        var status = statusMap[attr.status] || "";
        var year = attr.year ? String(attr.year) : "";
        var descParts = [];
        if (status) descParts.push(status);
        if (year) descParts.push(year);
        var descText = pickLocalized(attr.description, ["vi", "en"]);
        if (descText) descParts.push(descText.replace(/\s+/g, " ").substring(0, 120));
        items.push({
            name: name,
            link: WEB_BASE + "/title/" + m.id,
            cover: pickCover(m),
            description: descParts.join(" · "),
            host: WEB_BASE
        });
    }
    return items;
}

function extractMangaId(url) {
    var m = /([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i.exec(String(url || ""));
    return m ? m[1] : "";
}
