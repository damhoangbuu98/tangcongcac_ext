load('config.js');

function execute(url) {
    var target = normalizeUrl(url);
    var res = fetch(target, { headers: hfHeaders(), timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var doc = res.html();
    var pagesCount = String(doc.select("#load_pages").attr("value") || "").trim();
    return Response.success([
        {
            name: "Đọc trọn bộ" + (pagesCount ? " (" + pagesCount + " trang)" : ""),
            url: target,
            host: BASE_URL
        }
    ]);
}
