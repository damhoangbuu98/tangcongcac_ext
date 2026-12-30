load('config.js');

function execute(input, page) {
    var p = parseInt(page || "1", 10);
    if (isNaN(p) || p < 1) p = 1;
    var path = String(input || "/truyen-moi-cap-nhat").replace(/^https?:\/\/[^/]+/, "").replace(/\.html$/, "");
    var url = p === 1 ? (BASE_URL + path + ".html") : (BASE_URL + path + "/trang-" + p + ".html");
    var res = fetch(url, { headers: qqHeaders(), timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status + " " + url);
    var doc = res.html();
    var data = parseList(doc);
    var nextHref = doc.select(".page_redirect a[href*='trang-" + (p + 1) + "']").attr("href");
    var next = nextHref ? String(p + 1) : null;
    return Response.success(data, next);
}
