load('config.js');

// One video = one episode. Only the id is needed here, so no request unless the link is a v.douyin.com short link.
function execute(url) {
    let id = awemeId(url);
    if (!id) return Response.error("Không đọc được mã video Douyin trong link");
    return Response.success([{ name: "Video", url: videoLink(id) }]);
}
