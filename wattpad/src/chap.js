load('config.js');

function execute(url) {
    var partId = extractPartId(url);
    if (!partId) return Response.error("Không tìm thấy mã chương Wattpad từ: " + url);
    var res = fetch(API_V2 + "/storytext?id=" + partId, {
        headers: { "User-Agent": UserAgent.chrome() },
        timeout: 15000
    });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var html = String(res.text() || "").trim();
    if (!html) return Response.error("Chương không có nội dung");
    return Response.success(html);
}
