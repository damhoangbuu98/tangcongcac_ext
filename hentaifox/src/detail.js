load('config.js');

function execute(url) {
    var target = normalizeUrl(url);
    var res = fetch(target, { headers: hfHeaders(), timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var doc = res.html();

    var title = String(doc.select("h1").first().text() || "").trim();
    if (!title) return Response.error("Không đọc được tiêu đề gallery: " + target);

    var coverImg = doc.select(".cover img").first();
    var cover = normalizeUrl(coverImg.attr("data-src") || coverImg.attr("src") || "");

    var artists = [];
    doc.select(".artists a").forEach(function (a) {
        var t = String(a.text() || "").replace(/\s+\d[\d,]*$/, "").trim();
        if (t) artists.push(t);
    });

    var parodies = [];
    doc.select(".parodies a").forEach(function (a) {
        var t = String(a.text() || "").replace(/\s+\d[\d,]*$/, "").trim();
        if (t) parodies.push(t);
    });

    var genres = [];
    doc.select(".tags a, .categories a, .languages a").forEach(function (a) {
        var href = String(a.attr("href") || "").trim();
        var t = String(a.text() || "").replace(/\s+\d[\d,]*$/, "").trim();
        if (t && href && href !== "#") {
            genres.push({ title: t, input: href, script: "gen.js" });
        }
    });

    var pagesText = String(doc.select(".i_text.pages").text() || doc.select("#load_pages").attr("value") || "").trim();
    var info = [];
    if (pagesText) info.push("Số trang: " + pagesText);
    if (parodies.length > 0) info.push("Parody: " + parodies.join(", "));

    var suggests = parseThumbs(doc);
    var filteredSuggests = [];
    for (var i = 0; i < suggests.length; i++) {
        if (normalizeUrl(suggests[i].link) !== target) filteredSuggests.push(suggests[i]);
    }

    return Response.success({
        name: title,
        author: artists.join(", ") || "Không rõ",
        cover: cover,
        description: parodies.length > 0 ? ("Parody: " + parodies.join(", ")) : "",
        detail: info.join("<br>"),
        host: BASE_URL,
        genres: genres,
        suggests: filteredSuggests.length > 0 ? [{ title: "Liên quan", books: filteredSuggests.slice(0, 12) }] : []
    });
}
