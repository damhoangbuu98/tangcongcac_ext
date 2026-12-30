load('config.js');

function execute(slug, page) {
    var p = parseInt(page || "1", 10);
    if (isNaN(p) || p < 1) p = 1;
    var url = p === 1
        ? (BASE_URL + "/" + slug + ".htm")
        : (BASE_URL + "/" + slug + "/trang-" + p + ".htm");
    var res = fetch(url, { timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status + " " + url);
    var doc = res.html();
    var items = parseNewsItems(doc);
    var hasNext = doc.select("a[href*='trang-" + (p + 1) + ".htm']").size() > 0 || (items.length >= 15 && slug !== "tin-moi-nhat");
    return Response.success(items, hasNext ? String(p + 1) : "");
}
