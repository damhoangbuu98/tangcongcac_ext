load('config.js');

function execute(keyword, page) {
    var kw = String(keyword || "").trim();
    if (!kw) return Response.success([]);
    var target = (page && String(page).indexOf("http") === 0)
        ? String(page)
        : (BASE_URL + "/tim-kiem?q=" + encodeURIComponent(kw) + "&page=" + (page || "1"));
    var res = fetch(target, { headers: dtHeaders(), timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var doc = res.html();
    var items = parseStoryRows(doc);
    var next = items.length > 0 ? extractNextPage(doc) : null;
    if (next === target) next = null;
    return Response.success(items, next);
}
