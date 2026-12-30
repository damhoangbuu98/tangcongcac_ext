load('config.js');

function execute(input, page) {
    var p = parseInt(page || "1", 10);
    if (isNaN(p) || p < 1) p = 1;
    var q = String(input || "top=7");
    var url = API_BASE + "/articles?" + q + "&per_page=20&page=" + p;
    var res = fetch(url, { headers: devHeaders(), timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var items = mapArticles(res.json() || []);
    return Response.success(items, items.length >= 20 ? String(p + 1) : "");
}
