var BASE_URL = "https://tuoitre.vn";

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

function newsItems(doc) {
    var items = [];
    var seen = {};
    doc.select(".box-category-item").forEach(function (el) {
        var titleLink = el.select("a.box-category-link-title, h3 a, h2 a").first();
        var href = titleLink.attr("href") || el.select("a.box-category-link-with-avatar").first().attr("href");
        var link = normalizeLink(href);
        if (!link || !/-\d+\.htm/i.test(link) || seen[link]) return;
        var title = (titleLink.text() || titleLink.attr("title") || el.select("a.box-category-link-with-avatar").first().attr("title") || "").trim();
        if (!title) return;
        seen[link] = true;

        var img = el.select("img.box-category-avatar, img").first();
        var cover = img.attr("data-src") || img.attr("src") || "";
        if (cover.indexOf("data:") === 0) cover = "";

        var desc = el.select(".box-category-sapo").first().text().trim();
        var board = el.select(".box-category-category").first().text().trim();
        var timeEl = el.select(".pub-date, .time-ago-last-news, time").first();
        var time = timeEl.attr("title") || timeEl.attr("datetime") || "";

        items.push({
            name: title,
            link: link,
            cover: cover,
            description: desc,
            board: board,
            time: time,
            type: "news",
            host: BASE_URL
        });
    });
    return items;
}
