load('config.js');

function execute(url) {
    var base = cleanListUrl(url);
    var res = fetch(base + "&page=9999", { headers: wtHeaders(), timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var doc = res.html();
    var curText = doc.select(".paginate a[aria-current='true']").first().text().trim();
    var maxPage = parseInt(curText, 10) || 1;
    doc.select(".paginate a").forEach(function (a) {
        var n = parseInt(a.text().trim(), 10);
        if (n && n > maxPage) maxPage = n;
    });
    var pages = [];
    for (var p = maxPage; p >= 1; p--) {
        pages.push(base + "&page=" + p);
    }
    return Response.success(pages);
}
