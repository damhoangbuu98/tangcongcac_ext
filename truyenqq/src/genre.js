load('config.js');

function execute() {
    var res = fetch(BASE_URL + "/truyen-moi-cap-nhat.html", { headers: qqHeaders(), timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var doc = res.html();
    var seen = {};
    var genres = [];
    doc.select("a[href*='/the-loai/']").forEach(function (a) {
        var href = String(a.attr("href") || "").trim();
        var title = a.text().trim();
        if (!href || !title || seen[href]) return;
        seen[href] = true;
        var cleanPath = href.replace(/^https?:\/\/[^/]+/, "").replace(/\.html$/, "");
        genres.push({ title: title, input: cleanPath, script: "gen.js" });
    });
    return Response.success(genres);
}
