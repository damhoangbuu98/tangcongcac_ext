load('config.js');

function execute(input, page) {
    var p = parseInt(page || "1", 10);
    if (isNaN(p) || p < 1) p = 1;
    var key = String(input || "latest");
    var url = "";

    if (key === "latest") {
        url = BASE_URL + "/danh-sach/phim-moi-cap-nhat?page=" + p;
        var res = fetch(url, { timeout: 15000 });
        if (!res.ok) return Response.error("HTTP " + res.status);
        var json = res.json();
        var items = mapItems(json.items || [], "");
        var pag = json.pagination || {};
        var totalPages = parseInt(pag.totalPages || 1, 10) || 1;
        return Response.success(items, p < totalPages ? String(p + 1) : "");
    }

    if (key.indexOf("ds:") === 0) {
        url = BASE_URL + "/v1/api/danh-sach/" + encodeURIComponent(key.substring(3)) + "?page=" + p + "&limit=20";
    } else if (key.indexOf("tl:") === 0) {
        url = BASE_URL + "/v1/api/the-loai/" + encodeURIComponent(key.substring(3)) + "?page=" + p + "&limit=20";
    } else if (key.indexOf("qg:") === 0) {
        url = BASE_URL + "/v1/api/quoc-gia/" + encodeURIComponent(key.substring(3)) + "?page=" + p + "&limit=20";
    } else {
        url = BASE_URL + "/v1/api/danh-sach/" + encodeURIComponent(key) + "?page=" + p + "&limit=20";
    }

    var res2 = fetch(url, { timeout: 15000 });
    if (!res2.ok) return Response.error("HTTP " + res2.status);
    var j2 = res2.json();
    var data = j2.data || {};
    var cdn = data.APP_DOMAIN_CDN_IMAGE || "";
    var items2 = mapItems(data.items || [], cdn);
    var p2 = (data.params && data.params.pagination) ? data.params.pagination : {};
    var total2 = parseInt(p2.totalPages || 1, 10) || 1;
    return Response.success(items2, (items2.length > 0 && p < total2) ? String(p + 1) : "");
}
