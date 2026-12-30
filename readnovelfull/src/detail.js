load('config.js');

function execute(url) {
    var target = normalizeUrl(url);
    var res = fetch(target, { headers: rnfHeaders(), timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var doc = res.html();
    var name = doc.select("h3.title[itemprop='name'], .desc h3.title").first().text().trim();
    if (!name) return Response.error("Không đọc được thông tin truyện ở " + target);

    var cover = doc.select(".book img").first().attr("src") || "";
    var author = doc.select("a[href*='/authors/']").first().text().trim() ||
                 doc.select("[itemtype*='Person'] meta[itemprop='name']").first().attr("content") || "";
    var desc = doc.select(".desc-text").first().html() || "";

    var info = [];
    var statusText = "";
    doc.select("ul.info-meta li, .info li").forEach(function (li) {
        var txt = li.text().replace(/\s+/g, " ").trim();
        if (txt) {
            info.push(txt);
            if (txt.toLowerCase().indexOf("status") >= 0) statusText = txt;
        }
    });

    var genres = [];
    doc.select("a[href*='/genres/']").forEach(function (a) {
        var path = String(a.attr("href") || "").replace(/^https?:\/\/[^/]+/, "");
        var title = a.text().trim();
        if (path && title) genres.push({ title: title, input: path, script: "gen.js" });
    });

    return Response.success({
        name: name,
        author: author,
        cover: cover,
        description: desc,
        detail: info.join("<br>"),
        ongoing: statusText.toLowerCase().indexOf("completed") < 0,
        host: BASE_URL,
        genres: genres
    });
}
