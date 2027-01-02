load('config.js');

function execute(url) {
    var target = normalizeUrl(url);
    var res = fetch(target, { headers: xvHeaders(), timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var doc = res.html();
    var title = String(doc.select("meta[property='og:title']").attr("content") || "Phát video").trim();
    return Response.success([
        {
            name: title,
            url: target,
            host: BASE_URL
        }
    ]);
}
