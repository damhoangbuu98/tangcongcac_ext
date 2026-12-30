load('config.js');

function execute(keyword, page) {
    var kw = String(keyword || "").trim();
    if (!kw) return Response.error("Thiếu từ khoá tìm kiếm");
    var p = parseInt(page || "1", 10);
    if (isNaN(p) || p < 1) p = 1;
    var url = ALGOLIA_BASE + "/search?tags=story&query=" + encodeURIComponent(kw) + "&hitsPerPage=25&page=" + (p - 1);
    var res = fetch(url, { timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var json = res.json();
    var items = mapHits(json.hits || []);
    var nbPages = typeof json.nbPages === "number" ? json.nbPages : 1;
    var next = (p < nbPages && items.length > 0) ? String(p + 1) : "";
    return Response.success(items, next);
}
