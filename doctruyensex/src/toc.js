load('config.js');

function execute(url) {
    var canon = storyCanonicalPath(url);
    var target = normalizeUrl(canon || url);
    var res = fetch(target, { headers: dtHeaders(), timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var raw = res.text();

    var idMatch = raw.match(/data-story-id="(\d+)"/);
    var slugMatch = raw.match(/data-story-slug="([^"]+)"/);
    var countMatch = raw.match(/data-chapter-count="(\d+)"/);

    var slug = slugMatch ? slugMatch[1] : canon.replace(/^\/truyen\//, "");
    var count = countMatch ? (parseInt(countMatch[1], 10) || 1) : 1;
    var basePath = "/truyen/" + slug;
    var chapters = [];

    if (idMatch) {
        var apiRes = fetch(BASE_URL + "/ajax/chapter-options?story=" + idMatch[1], {
            headers: {
                "User-Agent": UserAgent.chrome(),
                "X-Requested-With": "XMLHttpRequest",
                "Accept": "application/json",
                "Referer": target
            },
            timeout: 15000
        });
        if (apiRes.ok) {
            try {
                var json = apiRes.json();
                var items = (json && json.items) ? json.items : [];
                for (var i = 0; i < items.length; i++) {
                    var n = parseInt(items[i][0], 10);
                    var chTitle = String(items[i][1] || "").trim();
                    var label = chTitle ? ("Chương " + n + ": " + chTitle) : ("Chương " + n);
                    chapters.push({
                        name: label,
                        url: n === 1 ? basePath : (basePath + "/chuong-" + n),
                        host: BASE_URL
                    });
                }
            } catch (e) {}
        }
    }

    if (chapters.length === 0) {
        for (var j = 1; j <= count; j++) {
            chapters.push({
                name: "Chương " + j,
                url: j === 1 ? basePath : (basePath + "/chuong-" + j),
                host: BASE_URL
            });
        }
    }

    return Response.success(chapters);
}
