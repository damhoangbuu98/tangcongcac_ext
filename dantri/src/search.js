load('config.js');

function execute(keyword, page) {
    var kw = String(keyword || "").trim();
    if (!kw) return Response.error("Thiếu từ khoá tìm kiếm");
    var p = parseInt(page || "1", 10);
    if (isNaN(p) || p < 1) p = 1;
    var url = BASE_URL + "/tim-kiem/" + encodeURIComponent(kw).replace(/%20/g, "+") + ".htm" + (p > 1 ? ("?pi=" + p) : "");
    var res = fetch(url, { timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var items = parseNewsItems(res.html());
    var next = items.length >= 10 ? String(p + 1) : "";
    return Response.success(items, next);
}
