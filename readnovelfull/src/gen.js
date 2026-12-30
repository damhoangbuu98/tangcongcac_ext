load('config.js');

function execute(input, page) {
    var p = parseInt(page || "1", 10);
    if (isNaN(p) || p < 1) p = 1;
    var path = String(input || "/novel-list/latest-release-novel").replace(/^https?:\/\/[^/]+/, "");
    var sep = path.indexOf("?") >= 0 ? "&" : "?";
    var url = BASE_URL + path + (p > 1 ? (sep + "page=" + p) : "");
    var res = fetch(url, { headers: rnfHeaders(), timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var doc = res.html();
    var items = parseList(doc);
    var hasNext = doc.select("ul.pagination li.next:not(.disabled) a").size() > 0;
    return Response.success(items, hasNext ? String(p + 1) : "");
}
