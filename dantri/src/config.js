var BASE_URL = "https://dantri.com.vn";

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
    doc.select("article").forEach(function (art) {
        var target = art.attr("data-content-target") || "";
        var titleLink = art.select("h3 a, h2 a, .article-title a").first();
        var href = titleLink.attr("href") || target || art.select("a[href*='.htm']").first().attr("href");
        var link = normalizeLink(href);
        if (!link || !/-\d{10,}\.htm/i.test(link) || seen[link]) return;
        var title = titleLink.text().trim() || art.select("a[href*='.htm']").first().attr("title").trim();
        if (!title) return;
        seen[link] = true;

        var img = art.select("img").first();
        var cover = img.attr("data-src") || img.attr("src") || "";
        if (cover.indexOf("data:") === 0) cover = "";
        var sapo = art.select(".article-excerpt, p").first().text().trim();

        items.push({
            name: title,
            link: link,
            cover: cover,
            description: sapo,
            type: "news",
            host: BASE_URL
        });
    });
    return items;
}
