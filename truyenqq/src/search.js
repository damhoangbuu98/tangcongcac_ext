load('config.js');

function execute(keyword, page) {
    var kw = String(keyword || "").trim();
    if (!kw) return Response.error("Thiếu từ khoá tìm kiếm");
    var headers = qqHeaders();
    headers["X-Requested-With"] = "XMLHttpRequest";
    var res = fetch(BASE_URL + "/frontend/search/search", {
        method: "POST",
        headers: headers,
        body: { search: kw, type: "0" },
        timeout: 15000
    });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var doc = res.html();
    var data = [];
    doc.select("li").forEach(function (li) {
        var a = li.select("a").first();
        var href = a.attr("href");
        var name = li.select(".search_info .name").first().text().trim() || a.text().trim();
        if (!href || !name) return;
        var img = li.select(".search_avatar img").first();
        var cover = img.attr("src") || img.attr("data-fb") || "";
        var other = li.select(".search_info .name_other").first().text().trim();
        var lastP = li.select(".search_info p").last().text().trim();
        var desc = [];
        if (lastP && lastP !== name && lastP !== other) desc.push(lastP);
        if (other) desc.push(other);
        data.push({
            name: name,
            link: href,
            cover: cover,
            description: desc.join(" · "),
            host: BASE_URL
        });
    });
    return Response.success(data, null);
}
