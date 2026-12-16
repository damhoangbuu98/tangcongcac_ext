load('config.js');

// data = the video link from chap.js. The share page gives aweme.snssdk.com/aweme/v1/playwm/?video_id=…, which answers
// 302 to a signed CDN mp4 (h264): play it as is, a fresh 302 every time.
function execute(data) {
    let loaded = loadAweme(awemeId(data));
    if (loaded.error) return Response.error(loaded.error);
    let stream = playUrl(loaded.item);
    if (!stream) return Response.error("Bài này là ảnh (图文), không có video để phát");
    return Response.success({
        type: "native",
        data: stream,
        host: "https://www.iesdouyin.com",
        // The link has no file extension, so the type cannot be guessed from it.
        mimeType: "video/mp4",
        headers: streamHeaders()
    });
}
