load('config.js');

// One short = one episode; only the id is needed, so no request.
function execute(url) {
    let id = videoId(url);
    if (!id) return Response.error("Không đọc được mã video YouTube trong link");
    return Response.success([{ name: "Video", url: shortsLink(id) }]);
}
