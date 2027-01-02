load('config.js');

function execute(url) {
    var target = normalizeUrl(url);
    var res = fetch(target, { headers: xvHeaders(), timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var raw = res.text();
    var doc = Html.parse(raw);

    var title = String(doc.select("meta[property='og:title']").attr("content") ||
        doc.select("h2.page-title").first().text() || "").trim();
    if (!title) return Response.error("Không đọc được tiêu đề video: " + target);

    var cover = normalizeUrl(doc.select("meta[property='og:image']").attr("content") || "");
    var duration = String(doc.select("h2.page-title .duration").first().text() || "").trim();
    var author = String(doc.select(".video-metadata .uploader-tag a, .main-uploader a").first().text() || "").trim();

    var genres = [];
    var seenG = {};
    doc.select(".video-tags-list a").forEach(function (a) {
        var href = String(a.attr("href") || "").trim();
        var t = String(a.text() || "").trim();
        if (!href || !t || href.indexOf("/tags/") < 0 || seenG[href]) return;
        seenG[href] = true;
        genres.push({ title: t, input: href, script: "gen.js" });
    });

    var suggests = [];
    var relMatch = raw.match(/var\s+video_related\s*=\s*(\[[\s\S]*?\]);/);
    if (relMatch) {
        try {
            var rel = JSON.parse(relMatch[1]);
            for (var i = 0; i < rel.length && suggests.length < 12; i++) {
                var r = rel[i];
                if (!r || !r.u || !r.tf) continue;
                suggests.push({
                    name: String(r.tf || r.t || "Video").trim(),
                    link: String(r.u),
                    cover: normalizeUrl(r.i || ""),
                    description: String(r.d || "").trim(),
                    host: BASE_URL
                });
            }
        } catch (e) {}
    }

    var info = [];
    if (duration) info.push("Thời lượng: " + duration);
    if (author) info.push("Kênh: " + author);

    return Response.success({
        name: title,
        author: author,
        cover: cover,
        description: String(doc.select("meta[name='description']").attr("content") || "").trim(),
        detail: info.join("<br>"),
        host: BASE_URL,
        genres: genres,
        suggests: suggests.length > 0 ? [{ title: "Video liên quan", books: suggests }] : []
    });
}
