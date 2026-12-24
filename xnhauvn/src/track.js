load('config.js');

// The stream link (`get_file/...?v-acctoken=...`) answers 302 to a signed CDN mp4 (`m.xnhaustream.com/...?verify=...`).
// Both tokens expire, so re-read the video page once the link chap.js found is old.
function execute(data) {
    let payload;
    try {
        payload = JSON.parse(data);
    } catch (error) {
        payload = { page: data };
    }
    let page = normalizeUrl(payload.page || "");
    let stream = String(payload.url || "").trim();
    if (!stream || !payload.at || Date.now() - payload.at > STREAM_FRESH_MS) {
        if (!page) return Response.error("Thiếu trang video");
        let response = fetchPage(page);
        if (!response.ok) return Response.error("HTTP " + response.status);
        stream = extractVideoUrl(response.text());
    }
    if (!stream || stream.indexOf("http") !== 0) {
        return Response.error("Không lấy được link phát (video riêng tư hoặc cần đăng nhập)");
    }
    return Response.success({
        type: "native",
        data: stream,
        host: originOf(stream),
        mimeType: "video/mp4",
        headers: {
            "User-Agent": UserAgent.chrome(),
            "Referer": BASE_URL + "/"
        }
    });
}
