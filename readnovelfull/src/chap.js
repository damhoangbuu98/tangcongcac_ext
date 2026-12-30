load('config.js');

function execute(url) {
    var target = normalizeUrl(url);
    var res = fetch(target, { headers: rnfHeaders(), timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var doc = res.html();
    var body = doc.select("#chr-content, #chapter-content").first();
    if (body.size() === 0) return Response.error("Không thấy nội dung chương ở " + target);
    body.select("script, style, ins, .ads, div[align='center']").remove();
    return Response.success(body.html());
}
