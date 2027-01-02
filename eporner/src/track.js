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
    var mimeType = payload.mimeType || "";

    if (!stream || !payload.at || Date.now() - payload.at > STREAM_FRESH_MS) {
        if (!page) return Response.error("Thiếu URL trang video");
        var out = fetchXhrSources(page);
        if (out.error) return Response.error(out.error);
        var chosen = null;
        for (var i = 0; i < out.servers.length; i++) {
            if (payload.label && out.servers[i].label === payload.label) {
                chosen = out.servers[i];
                break;
            }
        }
        if (!chosen && out.servers.length > 0) chosen = out.servers[0];
        if (chosen) {
            stream = chosen.src;
            mimeType = chosen.mimeType;
        }
    }

    if (!stream || stream.indexOf("http") !== 0) {
        return Response.error("Không lấy được link phát Eporner");
    }
    var result = {
        type: "native",
        data: stream,
        host: originOf(stream),
        headers: {
            "User-Agent": UserAgent.chrome(),
            "Referer": BASE_URL + "/"
        }
    };
    if (mimeType) result.mimeType = mimeType;
    return Response.success(result);
}
