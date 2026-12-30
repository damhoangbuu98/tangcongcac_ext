load('config.js');

function execute(url) {
    var target = normalizeUrl(url);
    var res = fetch(target, { headers: qqHeaders(), timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var doc = res.html();
    var name = doc.select("h1[itemprop='name'], .book_other h1").first().text().trim();
    if (!name) return Response.error("Không đọc được thông tin truyện ở " + target);

    var coverImg = doc.select(".book_avatar img").first();
    var cover = coverImg.attr("src") || coverImg.attr("data-fb") || "";
    var author = doc.select(".list-info .author a, .list-info .author p.col-xs-9").first().text().trim();

    var info = [];
    var statusText = "";
    doc.select(".list-info li").forEach(function (li) {
        var label = li.select("p.name").first().text().trim();
        var val = li.select("p").last().text().trim();
        if (label && val) {
            info.push(label + ": " + val);
            if (label.toLowerCase().indexOf("tình trạng") >= 0) statusText = val;
        }
    });

    var genres = [];
    doc.select("ul.list01 li a").forEach(function (a) {
        var path = String(a.attr("href") || "").replace(/^https?:\/\/[^/]+/, "").replace(/\.html$/, "");
        var title = a.text().trim();
        if (path && title) genres.push({ title: title, input: path, script: "gen.js" });
    });

    var desc = doc.select(".story-detail-info").first().html() || "";
    return Response.success({
        name: name,
        author: author,
        cover: cover,
        description: desc,
        detail: info.join("<br>"),
        ongoing: statusText.toLowerCase().indexOf("hoàn") < 0,
        host: BASE_URL,
        genres: genres
    });
}
