var BASE_URL = "https://www.webtoons.com";

function wtHeaders() {
    return {
        "Referer": BASE_URL + "/",
        "User-Agent": UserAgent.chrome()
    };
}

function cleanListUrl(url) {
    var u = String(url || "").trim().replace(/^http:/i, "https:");
    u = u.replace(/\/\/m\.webtoons\.com/i, "//www.webtoons.com");
    var m = /(https?:\/\/www\.webtoons\.com\/[^?#]+\?title_no=\d+)/i.exec(u);
    return m ? m[1] : u;
}

function parseWebtoonList(doc) {
    var seen = {};
    var items = [];
    doc.select("a[href*='list?title_no=']").forEach(function (a) {
        var link = cleanListUrl(a.attr("href"));
        if (!link || seen[link]) return;
        var title = a.select(".subj, .title, .info .subj").first().text().trim() || a.select("img").first().attr("alt").trim();
        if (!title) return;
        seen[link] = true;
        var img = a.select("img").first();
        var cover = img.attr("data-src") || img.attr("src") || "";
        var author = a.select(".author").first().text().trim();
        var genre = a.select(".genre").first().text().trim();
        var views = a.select(".grade_num").first().text().trim();
        var desc = [];
        if (genre) desc.push(genre);
        if (views) desc.push(views + " lượt xem");
        items.push({
            name: title,
            link: link,
            cover: cover,
            author: author,
            description: desc.join(" · "),
            host: BASE_URL
        });
    });
    return items;
}
