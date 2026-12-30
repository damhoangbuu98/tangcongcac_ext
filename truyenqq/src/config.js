function getBaseUrl() {
    var d = typeof DOMAIN !== "undefined" ? String(DOMAIN || "").trim() : "";
    if (!d) d = "https://truyenqqko.com";
    if (!/^https?:\/\//i.test(d)) d = "https://" + d;
    return d.replace(/\/+$/, "");
}

var BASE_URL = getBaseUrl();

function qqHeaders() {
    return {
        "Referer": BASE_URL + "/",
        "User-Agent": UserAgent.chrome()
    };
}

function normalizeUrl(url) {
    var u = String(url || "").trim();
    if (!u) return "";
    if (u.charAt(0) === "/") return BASE_URL + u;
    return u.replace(/^https?:\/\/[^/]*truyenqq[a-z0-9]*\.[a-z]+/i, BASE_URL);
}

function parseList(doc) {
    var data = [];
    doc.select("ul.list_grid > li").forEach(function (li) {
        var a = li.select(".book_info .book_name a").first();
        var href = a.attr("href");
        var name = a.text().trim();
        if (!href || !name) return;
        var img = li.select(".book_avatar img").first();
        var cover = img.attr("data-original") || img.attr("src") || img.attr("data-fb") || "";
        var chap = li.select(".last_chapter a").first().text().trim();
        var ago = li.select(".time-ago").first().text().trim();
        var desc = [];
        if (chap) desc.push(chap);
        if (ago) desc.push(ago);
        data.push({
            name: name,
            link: href,
            cover: cover,
            description: desc.join(" · "),
            host: BASE_URL
        });
    });
    return data;
}
