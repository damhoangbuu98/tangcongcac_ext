load('config.js');

function execute(input, page) {
    var p = parseInt(page || "1", 10) || 1;
    var key = String(input || "order:latest").trim();
    var query = "all";
    var order = "latest";
    if (key.indexOf("order:") === 0) {
        order = key.substring(6).trim() || "latest";
    } else if (key.indexOf("query:") === 0) {
        query = key.substring(6).trim() || "all";
        order = "top-weekly";
    } else if (key) {
        query = key;
    }

    var url = API_BASE + "/video/search/?query=" + encodeURIComponent(query) +
        "&per_page=24&page=" + p +
        "&thumbsize=big&order=" + encodeURIComponent(order) +
        "&gay=1&lq=1&format=json";
    var res = fetch(url, { headers: epHeaders(), timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var json = res.json();
    var items = mapVideoList(json.videos || []);
    var totalPages = parseInt(json.total_pages || "1", 10) || 1;
    var next = (p < totalPages && items.length > 0) ? String(p + 1) : null;
    return Response.success(items, next);
}
