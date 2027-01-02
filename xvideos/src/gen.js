load('config.js');

function execute(input, page) {
    var target = page ? normalizeUrl(page) : normalizeUrl(input || "/new/0");
    var res = fetch(target, { headers: xvHeaders(), timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var doc = res.html();
    var items = parseVideoThumbs(doc);
    var next = items.length > 0 ? extractNextUrl(doc) : null;
    if (next === target) next = null;
    return Response.success(items, next);
}
