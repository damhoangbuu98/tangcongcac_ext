load('config.js');

function execute(keyword, page) {
    var kw = String(keyword || "").trim();
    if (!kw) return Response.success([]);
    var target = page
        ? normalizeUrl(page)
        : (BASE_URL + "/search/?q=" + encodeURIComponent(kw) + "&page=1");
    var res = fetch(target, { headers: hfHeaders(), timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var doc = res.html();
    var items = parseThumbs(doc);
    var next = items.length > 0 ? extractNextUrl(doc) : null;
    if (next === target) next = null;
    return Response.success(items, next);
}
