var BASE_URL = "https://readnovelfull.com";

function rnfHeaders() {
    return {
        "User-Agent": UserAgent.chrome(),
        "Referer": BASE_URL + "/"
    };
}

function normalizeUrl(url) {
    var u = String(url || "").trim();
    if (!u) return "";
    if (u.charAt(0) === "/") return BASE_URL + u;
    return u.replace(/^https?:\/\/(?:www\.)?readnovelfull\.com/i, BASE_URL);
}

function parseList(doc) {
    var items = [];
    doc.select(".list.list-novel .row").forEach(function (row) {
        var a = row.select("h3.novel-title a").first();
        var href = a.attr("href");
        var name = a.text().trim();
        if (!href || !name) return;
        var cover = row.select("img.cover, img").first().attr("src") || "";
        var author = row.select(".author").first().text().trim();
        var chap = row.select(".text-info a").first().text().trim();
        items.push({
            name: name,
            link: href,
            cover: cover,
            author: author,
            description: chap,
            host: BASE_URL
        });
    });
    return items;
}
