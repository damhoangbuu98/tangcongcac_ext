load('config.js');

// Douyin web only searches by keyword once logged in ("登录后即可搜索更多精彩视频" + a login panel, checked 2026-12-16),
// so the search box takes a Douyin link or video id and opens that video.
function execute(query, page) {
    query = String(query || "").trim();
    if (!query) return Response.success([], "");
    if (parseInt(page, 10) > 1) return Response.success([], "");

    // The app's share text glues Chinese words to the link ("…/iRNBho6u/ 复制此链接"): stop at the first non-ASCII.
    let link = /(https?:\/\/)?[a-z0-9.-]*(douyin|iesdouyin)\.com\/[^\s"'<>\u0080-￿]+/i.exec(query);
    let target = link ? link[0] : query;
    if (!link && !/^\d{8,}$/.test(target)) {
        return Response.error("Douyin web chỉ cho tìm theo từ khoá khi đã đăng nhập nên tiện ích chưa hỗ trợ: dán link hoặc mã video Douyin để mở.");
    }

    let loaded = loadAweme(awemeId(target));
    if (loaded.error) return Response.error(loaded.error);
    return Response.success([itemFromAweme(loaded.item)], "");
}
