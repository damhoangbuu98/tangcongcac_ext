load('config.js');

function execute(url) {
    var gid = extractGalleryId(url);
    if (!gid) return Response.error("Không tìm thấy mã gallery: " + url);
    var res = apiGet(API_BASE + "/galleries/" + gid);
    if (!res.ok) return Response.error("HTTP " + res.status);
    var g = res.json();
    var count = (g && g.num_pages) ? g.num_pages : ((g && g.pages) ? g.pages.length : 0);
    return Response.success([
        {
            name: "Đọc trọn bộ" + (count ? " (" + count + " trang)" : ""),
            url: "/g/" + gid + "/",
            host: BASE_URL
        }
    ]);
}
