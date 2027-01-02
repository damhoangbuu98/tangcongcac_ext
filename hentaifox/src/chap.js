load('config.js');

function execute(url) {
    var target = normalizeUrl(url);
    var res = fetch(target, { headers: hfHeaders(), timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);

    var rawHtml = res.text();
    var doc = Html.parse(rawHtml);
    var loadDir = String(doc.select("#load_dir").attr("value") || "").trim();
    var loadId = String(doc.select("#load_id").attr("value") || "").trim();
    var extMap = extractExtMap(rawHtml);

    if (!loadDir || !loadId || !extMap) {
        return Response.error("Không giải mã được danh sách ảnh HentaiFox");
    }

    var cdnOrigin = DEFAULT_CDN;
    var sampleImg = normalizeUrl(doc.select(".gallery_thumb img").first().attr("data-src") ||
        doc.select(".gallery_thumb img").first().attr("src") ||
        doc.select(".cover img").first().attr("data-src") ||
        doc.select(".cover img").first().attr("src") || "");
    var om = sampleImg.match(/^(https?:\/\/[^/]+)/i);
    if (om) cdnOrigin = om[1];

    var total = parseInt(doc.select("#load_pages").attr("value") || "0", 10) || 0;
    var keys = Object.keys(extMap).sort(function (a, b) { return parseInt(a, 10) - parseInt(b, 10); });
    if (total === 0) total = keys.length;

    var pages = [];
    for (var i = 1; i <= total; i++) {
        var meta = String(extMap[String(i)] || "j");
        var ext = mapPageExt(meta);
        var altExt = ext === "webp" ? "jpg" : "webp";
        var baseImg = cdnOrigin + "/" + loadDir + "/" + loadId + "/" + i;
        pages.push({
            link: baseImg + "." + ext,
            fallback: [baseImg + "." + altExt],
            referer: BASE_URL + "/"
        });
    }
    if (pages.length === 0) return Response.error("Không thấy ảnh nào ở " + target);
    return Response.success(pages);
}
