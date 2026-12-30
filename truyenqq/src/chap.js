load('config.js');

function execute(url) {
    var target = normalizeUrl(url);
    var res = fetch(target, { headers: qqHeaders(), timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var doc = res.html();
    var pages = [];
    doc.select(".page-chapter").forEach(function (div) {
        if (div.hasClass("page-chapter-banner")) return;
        var img = div.select("img").first();
        var link = img.attr("data-original") || img.attr("data-cdn") || img.attr("src") || "";
        link = String(link).trim();
        if (!link || link.indexOf("website-chinh-thuc") >= 0) return;
        if (link.indexOf("//") === 0) link = "https:" + link;
        var fb = img.attr("data-fb") || "";
        pages.push({
            link: link,
            fallback: fb ? [fb] : [],
            referer: BASE_URL + "/"
        });
    });
    if (pages.length === 0) return Response.error("Không thấy ảnh chương nào ở " + target);
    return Response.success(pages);
}
