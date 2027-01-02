load('config.js');

function execute(data) {
    var payload;
    try {
        payload = JSON.parse(data);
    } catch (e) {
        payload = { page: data };
    }
    var page = normalizeUrl(payload.page || "");
    var stream = String(payload.url || "").trim();
    var kind = String(payload.kind || "hls");

    if (!stream || !payload.at || Date.now() - payload.at > STREAM_FRESH_MS) {
        if (!page) return Response.error("Thiếu URL trang video");
        var res = fetch(page, { headers: xvHeaders(), timeout: 15000 });
        if (!res.ok) return Response.error("HTTP " + res.status);
        var s = extractStreams(res.text());
        stream = s[kind] || s.hls || s.high || s.low || "";
    }
    if (!stream || stream.indexOf("http") !== 0) {
        return Response.error("Không lấy được link phát XVideos");
    }

    var out = {
        type: "native",
        data: stream,
        host: originOf(stream),
        headers: {
            "User-Agent": UserAgent.chrome(),
            "Referer": BASE_URL + "/"
        }
    };
    if (payload.mimeType) out.mimeType = payload.mimeType;
    return Response.success(out);
}
