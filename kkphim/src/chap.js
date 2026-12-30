load('config.js');

function execute(url) {
    var slug = extractSlug(url);
    var m = /[?&]ep=([^&#]+)/.exec(String(url || ""));
    var targetEp = m ? decodeURIComponent(m[1]) : "";
    var res = fetch(BASE_URL + "/phim/" + slug, { timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var json = res.json();
    var servers = (json && Array.isArray(json.episodes)) ? json.episodes : [];

    var sources = [];
    for (var s = 0; s < servers.length; s++) {
        var srvName = servers[s].server_name || ("Server " + (s + 1));
        var list = servers[s].server_data || [];
        var ep = null;
        for (var i = 0; i < list.length; i++) {
            var candidate = String(list[i].slug || list[i].name || (i + 1));
            if (!targetEp || candidate === targetEp) {
                ep = list[i];
                break;
            }
        }
        if (!ep) continue;
        if (ep.link_m3u8) {
            sources.push({ title: srvName + " (HLS)", data: ep.link_m3u8 });
        } else if (ep.link_embed) {
            sources.push({ title: srvName + " (Web)", data: ep.link_embed });
        }
    }
    if (sources.length === 0) return Response.error("Không tìm thấy nguồn phát cho tập này");
    return Response.success(sources);
}
