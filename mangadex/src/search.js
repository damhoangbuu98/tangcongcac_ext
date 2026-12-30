load('config.js');

function execute(keyword, page) {
    var kw = String(keyword || "").trim();
    if (!kw) return Response.error("Thiếu từ khoá tìm kiếm");
    var directId = extractMangaId(kw);
    if (directId && kw.indexOf("mangadex.org") >= 0) {
        var oneRes = apiGet(API_BASE + "/manga?ids[]=" + directId + "&includes[]=cover_art&" + contentRatingsQuery());
        if (!oneRes.ok) return Response.error("HTTP " + oneRes.status);
        return Response.success(mapMangaList(oneRes.json()), null);
    }

    var p = parseInt(page || "1", 10);
    if (isNaN(p) || p < 1) p = 1;
    var limit = 20;
    var offset = (p - 1) * limit;
    var params = [
        "title=" + encodeURIComponent(kw),
        "limit=" + limit,
        "offset=" + offset,
        "includes[]=cover_art",
        "order[relevance]=desc",
        contentRatingsQuery()
    ];
    var res = apiGet(API_BASE + "/manga?" + params.join("&"));
    if (!res.ok) return Response.error("HTTP " + res.status);
    var json = res.json();
    var items = mapMangaList(json);
    var total = typeof json.total === "number" ? json.total : 0;
    var next = (items.length >= limit && offset + limit < total) ? String(p + 1) : null;
    return Response.success(items, next);
}
