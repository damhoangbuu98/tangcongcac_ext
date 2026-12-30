var BASE_URL = "https://genk.vn";

function escapeHtml(text) {
    return String(text || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function normalizeLink(href) {
    var s = String(href || "").trim();
    if (!s) return "";
    if (/^https?:\/\//i.test(s)) return s.split("#")[0];
    if (s.indexOf("//") === 0) return "https:" + s.split("#")[0];
    if (s.charAt(0) === "/") return BASE_URL + s.split("#")[0];
    return BASE_URL + "/" + s.split("#")[0];
}

function parseNewsItems(doc) {
    var items = [];
    var seen = {};
    doc.select("li.knswli, .knswli, .kbwcb-left, article").forEach(function (el) {
        var titleLink = el.select("h4 a, h3 a, h2 a, .knswli-title a").first();
        var href = titleLink.attr("href") || el.select("a[href$='.chn']").first().attr("href");
        var link = normalizeLink(href);
        if (!link || !/-\d{12,}\.chn/i.test(link) || seen[link]) return;
        var title = titleLink.text().trim() || titleLink.attr("title").trim();
        if (!title) return;
        seen[link] = true;

        var img = el.select("img").first();
        var cover = img.attr("data-src") || img.attr("src") || "";
        if (cover.indexOf("data:") === 0) cover = "";
        var sapo = el.select(".knswli-sapo, .sapo").first().text().trim();
        var time = el.select(".knswli-time, time").first().attr("title") || el.select(".knswli-time").first().text().trim();

        items.push({
            name: title,
            link: link,
            cover: cover,
            description: sapo,
            time: time,
            type: "news",
            host: BASE_URL
        });
    });
    if (items.length === 0) {
        doc.select("a[href$='.chn']").forEach(function (a) {
            var link = normalizeLink(a.attr("href"));
            var title = (a.text() || a.attr("title") || "").trim();
            if (!link || !/-\d{12,}\.chn/i.test(link) || !title || title.length < 15 || seen[link]) return;
            seen[link] = true;
            items.push({ name: title, link: link, type: "news", host: BASE_URL });
        });
    }
    return items;
}
