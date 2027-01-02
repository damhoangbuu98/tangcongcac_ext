load('config.js');

function execute(url) {
    var target = normalizeUrl(url);
    var out = fetchXhrSources(target);
    if (out.error) return Response.error(out.error);
    if (!out.servers || out.servers.length === 0) {
        return Response.error("Không thấy nguồn phát nào ở " + target);
    }
    var now = Date.now();
    var list = [];
    for (var i = 0; i < out.servers.length; i++) {
        var s = out.servers[i];
        list.push({
            title: s.label,
            data: JSON.stringify({ page: target, label: s.label, url: s.src, mimeType: s.mimeType, at: now })
        });
    }
    return Response.success(list);
}
