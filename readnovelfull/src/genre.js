load('config.js');

function execute() {
    var res = fetch(BASE_URL + "/novel-list/latest-release-novel", { headers: rnfHeaders(), timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var doc = res.html();
    var seen = {};
    var genres = [];
    doc.select("a[href*='/genres/']").forEach(function (a) {
        var href = String(a.attr("href") || "").trim();
        var path = href.replace(/^https?:\/\/[^/]+/, "");
        var title = a.text().trim();
        if (!path || !title || seen[path]) return;
        seen[path] = true;
        genres.push({ title: title, input: path, script: "gen.js" });
    });
    return Response.success(genres);
}
