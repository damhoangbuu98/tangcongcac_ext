load('config.js');

function execute(url) {
    var vid = extractVideoId(url);
    var target = normalizeUrl(url);
    var title = "Phát video";
    if (vid) {
        var res = fetch(API_BASE + "/video/id/?id=" + encodeURIComponent(vid) + "&format=json", {
            headers: epHeaders(),
            timeout: 15000
        });
        if (res.ok) {
            try {
                var v = res.json();
                if (v && v.title) title = v.title;
            } catch (e) {}
        }
    }
    return Response.success([{ name: title, url: target, host: BASE_URL }]);
}
