load('config.js');

function execute(url) {
    var slug = extractSlug(url);
    if (!slug) return Response.error("Không tìm thấy mã phim từ: " + url);
    var res = fetch(BASE_URL + "/phim/" + slug, { timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var json = res.json();
    var servers = (json && Array.isArray(json.episodes)) ? json.episodes : [];
    if (servers.length === 0) return Response.error("Phim chưa có tập nào");

    var seen = {};
    var chapters = [];
    for (var s = 0; s < servers.length; s++) {
        var list = servers[s].server_data || [];
        for (var i = 0; i < list.length; i++) {
            var ep = list[i];
            var epSlug = String(ep.slug || ep.name || (i + 1));
            if (seen[epSlug]) continue;
            seen[epSlug] = true;
            chapters.push({
                name: ep.name ? ("Tập " + ep.name) : epSlug,
                url: BASE_URL + "/phim/" + slug + "?ep=" + encodeURIComponent(epSlug),
                host: BASE_URL
            });
        }
    }
    if (chapters.length === 0) return Response.error("Phim chưa có tập nào");
    return Response.success(chapters);
}
