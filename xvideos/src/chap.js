load('config.js');

function execute(url) {
    var target = normalizeUrl(url);
    var res = fetch(target, { headers: xvHeaders(), timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var streams = extractStreams(res.text());
    var servers = [];
    var now = Date.now();
    if (streams.hls) {
        servers.push({
            title: "HLS (Auto HD)",
            data: JSON.stringify({ page: target, url: streams.hls, kind: "hls", at: now })
        });
    }
    if (streams.high) {
        servers.push({
            title: "MP4 (High)",
            data: JSON.stringify({ page: target, url: streams.high, kind: "high", mimeType: "video/mp4", at: now })
        });
    }
    if (streams.low) {
        servers.push({
            title: "MP4 (Low)",
            data: JSON.stringify({ page: target, url: streams.low, kind: "low", mimeType: "video/mp4", at: now })
        });
    }
    if (servers.length === 0) {
        return Response.error("Không tìm thấy luồng phát ở " + target);
    }
    return Response.success(servers);
}
