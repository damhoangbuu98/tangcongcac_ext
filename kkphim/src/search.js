load('config.js');

function execute(keyword, page) {
    var kw = String(keyword || "").trim();
    if (!kw) return Response.error("Thiếu từ khoá tìm kiếm");
    var p = parseInt(page || "1", 10);
    if (isNaN(p) || p < 1) p = 1;
    var url = BASE_URL + "/v1/api/tim-kiem?keyword=" + encodeURIComponent(kw) + "&page=" + p + "&limit=20";
    var res = fetch(url, { timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var json = res.json();
    var data = json.data || {};
    var cdn = data.APP_DOMAIN_CDN_IMAGE || "";
    var items = mapItems(data.items || [], cdn);
    var pag = (data.params && data.params.pagination) ? data.params.pagination : {};
    var total = parseInt(pag.totalPages || 1, 10) || 1;
    return Response.success(items, (items.length > 0 && p < total) ? String(p + 1) : "");
}
