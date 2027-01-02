load('config.js');

function execute(keyword, page) {
    var kw = String(keyword || "").trim();
    if (!kw) return Response.success([]);
    var target = (page && String(page).indexOf("http") === 0)
        ? String(page)
        : (BASE_URL + "/?k=" + encodeURIComponent(kw) + "&p=" + Math.max(0, (parseInt(page || "1", 10) || 1) - 1));
    var res = fetch(target, { headers: xvHeaders(), timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var doc = res.html();
    var items = parseVideoThumbs(doc);
    var next = items.length > 0 ? extractNextUrl(doc) : null;
    if (next === target) next = null;
    return Response.success(items, next);
}
