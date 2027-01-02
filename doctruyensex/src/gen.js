load('config.js');

function execute(input, page) {
    var target = page ? normalizeUrl(page) : normalizeUrl(input || "/danh-sach/truyen-moi");
    var res = fetch(target, { headers: dtHeaders(), timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var doc = res.html();
    var items = parseStoryRows(doc);
    var next = items.length > 0 ? extractNextPage(doc) : null;
    if (next === target) next = null;
    return Response.success(items, next);
}
