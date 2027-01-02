load('config.js');

function execute(url) {
    var vid = extractVideoId(url);
    if (!vid) return Response.error("Không tìm thấy mã video Eporner: " + url);
    var res = fetch(API_BASE + "/video/id/?id=" + encodeURIComponent(vid) + "&thumbsize=big&format=json", {
        headers: epHeaders(),
        timeout: 15000
    });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var v = res.json();
    if (!v || !v.id) return Response.error("Không đọc được thông tin video " + vid);

    var cover = (v.default_thumb && v.default_thumb.src) ? v.default_thumb.src : "";
    var info = [];
    if (v.length_min) info.push("Thời lượng: " + v.length_min);
    if (v.views) info.push("Lượt xem: " + v.views);
    if (v.rate) info.push("Đánh giá: " + v.rate);
    if (v.added) info.push("Ngày đăng: " + v.added);

    var genres = [];
    if (v.keywords) {
        var parts = String(v.keywords).split(",");
        for (var i = 0; i < parts.length && genres.length < 12; i++) {
            var k = parts[i].trim();
            if (k) genres.push({ title: k, input: "query:" + k, script: "gen.js" });
        }
    }

    return Response.success({
        name: v.title || ("Video " + v.id),
        cover: cover,
        description: v.keywords ? ("Từ khoá: " + v.keywords) : "",
        detail: info.join("<br>"),
        host: BASE_URL,
        genres: genres
    });
}
