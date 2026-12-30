load('config.js');

function execute(keyword, page) {
    var kw = String(keyword || "").trim();
    if (!kw) return Response.error("Thiếu từ khoá tìm kiếm");
    var offset = parseInt(page || "0", 10);
    if (isNaN(offset) || offset < 0) offset = 0;
    var limit = 25;
    var url = API_BASE + "?format=json&limit=" + limit + "&offset=" + offset + "&title=" + encodeURIComponent("^" + kw);
    var res = fetch(url, { timeout: 15000 });
    if (res.status === 404) return Response.success([], "");
    if (!res.ok) return Response.error("HTTP " + res.status);
    var json = res.json();
    var items = mapBooks(json.books || []);
    return Response.success(items, items.length >= limit ? String(offset + limit) : "");
}
