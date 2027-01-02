load('config.js');

function execute(url) {
    var target = normalizeUrl(url);
    var res = fetch(target, { headers: dtHeaders(), timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var doc = res.html();
    var content = doc.select(".chapter-content").first();
    if (!content.text().trim()) {
        return Response.error("Không thấy nội dung chương ở " + target);
    }
    content.select("script, style, .ads, .rate-box").remove();
    return Response.success(content.html());
}
