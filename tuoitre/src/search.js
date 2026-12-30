load('config.js');

function execute(keyword, page) {
    var kw = String(keyword || "").trim();
    if (!kw) return Response.error("Thiếu từ khoá tìm kiếm");
    var p = parseInt(page || "1", 10);
    if (isNaN(p) || p < 1) p = 1;

    var url = BASE_URL + "/api/search-news.htm?keywords=" + encodeURIComponent(kw) + "&pageIndex=" + p + "&type=0&zoneId=0";
    var res = fetch(url, { timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var json = res.json();
    var html = json && json.html ? String(json.html) : "";
    if (!html.trim()) return Response.success([], "");
    var items = newsItems(Html.parse(html));
    var total = typeof json.total === "number" ? json.total : 0;
    var next = (items.length > 0 && p * 20 < total) ? String(p + 1) : "";
    return Response.success(items, next);
}
