load('config.js');

function execute(keyword, page) {
    var kw = String(keyword || "").trim();
    if (!kw) return Response.success([]);
    var p = parseInt(page || "1", 10) || 1;
    var q = (langQueryPrefix() + kw).trim();
    var res = apiGet(API_BASE + "/search?query=" + encodeURIComponent(q) + "&page=" + p);
    if (!res.ok) return Response.error("HTTP " + res.status);
    var json = res.json();
    var items = mapGalleryList(json.result || []);
    var numPages = parseInt(json.num_pages || "1", 10) || 1;
    var next = (p < numPages && items.length > 0) ? String(p + 1) : null;
    return Response.success(items, next);
}
