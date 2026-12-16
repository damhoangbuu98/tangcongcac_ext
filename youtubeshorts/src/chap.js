load('config.js');

// A single server: YouTube's embedded player.
function execute(url) {
    let id = videoId(url);
    if (!id) return Response.error("Không đọc được mã video YouTube trong link");
    return Response.success([{ title: "YouTube", data: shortsLink(id) }]);
}
