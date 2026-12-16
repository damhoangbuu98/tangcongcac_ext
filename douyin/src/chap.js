load('config.js');

// A single server: track.js reads the share page and returns the play link, so the link is always fresh.
function execute(url) {
    let id = awemeId(url);
    if (!id) return Response.error("Không đọc được mã video Douyin trong link");
    return Response.success([{ title: "MP4", data: videoLink(id) }]);
}
