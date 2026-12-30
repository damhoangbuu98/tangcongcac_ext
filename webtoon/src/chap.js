load('config.js');

function execute(url) {
    var res = fetch(url, { headers: wtHeaders(), timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var doc = res.html();
    var images = [];
    doc.select("#_imageList img._images").forEach(function (img) {
        var link = img.attr("data-url") || img.attr("src") || "";
        link = String(link).trim();
        if (!link) return;
        images.push({ link: link, referer: BASE_URL + "/" });
    });
    if (images.length === 0) return Response.error("Không thấy ảnh chương nào ở " + url);
    return Response.success(images);
}
