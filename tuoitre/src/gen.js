load('config.js');

function execute(slug, page) {
    var token = String(page || "");
    var zoneId = "";
    var p = 1;
    var url = "";

    if (!token) {
        url = BASE_URL + "/" + slug + ".htm";
    } else if (token.indexOf("|") >= 0) {
        var parts = token.split("|");
        zoneId = parts[0];
        p = parseInt(parts[1], 10) || 2;
        url = BASE_URL + "/timeline/" + zoneId + "/trang-" + p + ".htm";
    } else {
        p = parseInt(token, 10) || 2;
        url = BASE_URL + "/" + slug + ".htm";
    }

    var res = fetch(url, { timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status + " " + url);
    var doc = res.html();
    var items = newsItems(doc);

    if (!zoneId) {
        zoneId = String(doc.select("#hdZoneId").first().attr("value") || "").trim();
    }
    var next = (zoneId && zoneId !== "0" && items.length >= 10) ? (zoneId + "|" + (p + 1)) : "";
    return Response.success(items, next);
}
