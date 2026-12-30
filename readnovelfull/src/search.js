load('config.js');

function execute(keyword, page) {
    var kw = String(keyword || "").trim();
    if (!kw) return Response.error("Thiếu từ khoá tìm kiếm");
    var p = parseInt(page || "1", 10);
    if (isNaN(p) || p < 1) p = 1;
    var url = BASE_URL + "/novel-list/search?keyword=" + encodeURIComponent(kw) + (p > 1 ? ("&page=" + p) : "");
    var res = fetch(url, { headers: rnfHeaders(), timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var doc = res.html();
    var items = parseList(doc);
    var hasNext = doc.select("ul.pagination li.next:not(.disabled) a").size() > 0;
    return Response.success(items, hasNext ? String(p + 1) : "");
}
