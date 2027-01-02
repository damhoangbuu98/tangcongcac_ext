load('config.js');

function execute(url) {
    var gid = extractGalleryId(url);
    if (!gid) return Response.error("Không tìm thấy mã gallery: " + url);

    var res = apiGet(API_BASE + "/galleries/" + gid);
    if (!res.ok) return Response.error("HTTP " + res.status);
    var g = res.json();
    var pages = (g && g.pages) ? g.pages : [];
    if (pages.length === 0) return Response.error("Gallery #" + gid + " không có trang ảnh nào");

    var cdn = getCdnConfig();
    var servers = (cdn.image_servers && cdn.image_servers.length > 0) ? cdn.image_servers : DEFAULT_IMG_SERVERS;
    var result = [];
    for (var i = 0; i < pages.length; i++) {
        var p = pages[i];
        if (!p || !p.path) continue;
        var rel = String(p.path).replace(/^\/+/, "");
        var primary = servers[0] + "/" + rel;
        var fallbacks = [];
        for (var j = 1; j < servers.length; j++) {
            fallbacks.push(servers[j] + "/" + rel);
        }
        result.push({
            link: primary,
            fallback: fallbacks,
            width: p.width || 0,
            height: p.height || 0
        });
    }
    return Response.success(result);
}
