load('config.js');

function execute(keyword, page) {
    var kw = String(keyword || "").trim();
    if (!kw) return Response.error("Thiếu từ khoá tìm kiếm");
    var p = parseInt(page || "1", 10);
    if (isNaN(p) || p < 1) p = 1;
    var tag = kw.toLowerCase().replace(/[^a-z0-9]/g, "");
    var items = [];
    if (tag) {
        var r1 = fetch(API_BASE + "/articles?tag=" + encodeURIComponent(tag) + "&per_page=20&page=" + p, { headers: devHeaders(), timeout: 15000 });
        if (r1.ok) items = mapArticles(r1.json() || []);
    }
    if (items.length === 0 && p === 1) {
        var r2 = fetch(API_BASE + "/articles?top=30&per_page=40", { headers: devHeaders(), timeout: 15000 });
        if (r2.ok) {
            var qLower = kw.toLowerCase();
            var filtered = (r2.json() || []).filter(function (a) {
                return String(a.title || "").toLowerCase().indexOf(qLower) >= 0 ||
                       String(a.description || "").toLowerCase().indexOf(qLower) >= 0;
            });
            items = mapArticles(filtered);
        }
    }
    return Response.success(items, items.length >= 20 ? String(p + 1) : "");
}
