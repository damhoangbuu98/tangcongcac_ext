load('config.js');

function execute(keyword, page) {
    var kw = String(keyword || "").trim();
    if (!kw) return Response.success([]);
    var p = parseInt(page || "1", 10) || 1;
    var url = API_BASE + "/video/search/?query=" + encodeURIComponent(kw) +
        "&per_page=24&page=" + p +
        "&thumbsize=big&order=most-popular&gay=1&lq=1&format=json";
    var res = fetch(url, { headers: epHeaders(), timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var json = res.json();
    var items = mapVideoList(json.videos || []);
    var totalPages = parseInt(json.total_pages || "1", 10) || 1;
    var next = (p < totalPages && items.length > 0) ? String(p + 1) : null;
    return Response.success(items, next);
}
