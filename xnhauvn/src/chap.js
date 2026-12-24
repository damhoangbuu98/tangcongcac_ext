load('config.js');

// The player config on the video page holds the direct mp4 (`video_url: '...get_file/...?v-acctoken=...'`).
// Private / login-only videos ship no video_url.
function execute(url) {
    url = normalizeUrl(url);
    let response = fetchPage(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let text = response.text();
    let stream = extractVideoUrl(text);
    if (!stream) {
        return Response.error("Không tìm thấy link phát (video riêng tư hoặc cần đăng nhập)");
    }
    return Response.success([
        { title: "MP4", data: JSON.stringify({ page: url, url: stream, at: Date.now() }) }
    ]);
}
