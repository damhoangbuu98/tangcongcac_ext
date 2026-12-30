load('config.js');

function execute(url) {
    var target = normalizeUrl(url);
    var res = fetch(target, { headers: qqHeaders(), timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var doc = res.html();
    var data = [];
    doc.select(".works-chapter-list .works-chapter-item a").forEach(function (a) {
        var name = a.text().trim();
        var href = a.attr("href");
        if (!name || !href) return;
        data.push({ name: name, url: href, host: BASE_URL });
    });
    if (data.length === 0) return Response.error("Không thấy chương nào ở " + target);
    data.reverse();
    return Response.success(data);
}
