load('config.js');

function execute(url) {
    var target = normalizeUrl(url);
    var res = fetch(target, { headers: rnfHeaders(), timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var doc = res.html();
    var novelId = doc.select("#rating").first().attr("data-novel-id") || "";
    if (!novelId) {
        var m = /data-novel-id=["'](\d+)["']/i.exec(res.text());
        if (m) novelId = m[1];
    }
    if (!novelId) return Response.error("Không tìm thấy mã truyện để tải mục lục");

    var tocRes = fetch(BASE_URL + "/ajax/chapter-archive?novelId=" + novelId, { headers: rnfHeaders(), timeout: 20000 });
    if (!tocRes.ok) return Response.error("HTTP " + tocRes.status + " khi tải mục lục");
    var tocDoc = tocRes.html();
    var data = [];
    tocDoc.select("ul.list-chapter li a, a").forEach(function (a) {
        var href = a.attr("href");
        var name = a.attr("title") || a.text().trim();
        if (!href || !name) return;
        data.push({ name: name.trim(), url: href, host: BASE_URL });
    });
    if (data.length === 0) return Response.error("Không thấy chương nào");
    return Response.success(data);
}
