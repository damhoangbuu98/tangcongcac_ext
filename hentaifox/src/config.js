var BASE_URL = "https://hentaifox.com";
var DEFAULT_CDN = "https://i3.hentaifoxcd.com";

function hfHeaders() {
    return {
        "User-Agent": UserAgent.chrome(),
        "Referer": BASE_URL + "/"
    };
}

function normalizeUrl(u) {
    var s = String(u || "").trim();
    if (!s || s === "#") return "";
    if (s.indexOf("//") === 0) return "https:" + s;
    if (s.indexOf("http") === 0) return s;
    if (s.charAt(0) !== "/") s = "/" + s;
    return BASE_URL + s;
}

function parseThumbs(doc) {
    var items = [];
    var seen = {};
    doc.select(".thumb").forEach(function (el) {
        var linkEl = el.select(".caption a").first();
        var href = linkEl.attr("href") || el.select("a").first().attr("href") || "";
        href = String(href).trim();
        if (!href || href.indexOf("/gallery/") < 0 || seen[href]) return;
        seen[href] = true;

        var title = String(linkEl.text() || el.select(".caption").text() || "").trim();
        if (!title) title = String(el.select("img").first().attr("alt") || "Gallery").trim();

        var img = el.select("img").first();
        var cover = img.attr("data-src") || img.attr("src") || "";
        cover = normalizeUrl(cover);

        var cat = String(el.select(".thumb_cat").text() || "").trim();
        items.push({
            name: title,
            link: href,
            cover: cover,
            description: cat,
            host: BASE_URL
        });
    });
    return items;
}

function extractNextUrl(doc) {
    var nextHref = "";
    doc.select(".pagination a").forEach(function (a) {
        var txt = String(a.text() || "").trim().toLowerCase();
        var href = String(a.attr("href") || "").trim();
        if (!href || href === "#") return;
        if (txt === "next" || txt === "»" || txt === ">") {
            nextHref = normalizeUrl(href);
        }
    });
    return nextHref || null;
}

function extractExtMap(rawHtml) {
    var m = rawHtml.match(/g_th\s*=\s*\$\.parseJSON\('([^']+)'\)/) ||
        rawHtml.match(/g_th\s*=\s*JSON\.parse\('([^']+)'\)/);
    if (!m) return null;
    try {
        return JSON.parse(m[1]);
    } catch (e) {
        return null;
    }
}

function mapPageExt(code) {
    var c = String(code || "").charAt(0).toLowerCase();
    if (c === "w") return "webp";
    if (c === "p") return "png";
    if (c === "g") return "gif";
    return "jpg";
}
