load('config.js');

function execute(url) {
    var canon = storyCanonicalPath(url);
    var target = normalizeUrl(canon || url);
    var res = fetch(target, { headers: dtHeaders(), timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var raw = res.text();
    var doc = Html.parse(raw);

    var titleMatch = raw.match(/data-story-title="([^"]+)"/);
    var name = titleMatch ? titleMatch[1] : String(doc.select("h1").first().text() || "").trim();
    if (!name) name = String(doc.select("title").text() || "").split(" - ")[0].trim();
    if (!name) return Response.error("Không đọc được tiêu đề truyện: " + target);

    var countMatch = raw.match(/data-chapter-count="(\d+)"/);
    var chapCount = countMatch ? countMatch[1] : "1";

    var author = String(doc.select(".chapter-meta a[href*='/tac-gia/'], .reader-meta a[href*='/tac-gia/']").first().text() || "").trim();
    if (!author) {
        var metaText = String(doc.select(".chapter-meta").first().text() || "").trim();
        if (metaText) author = metaText.split("·")[0].trim();
    }

    var genres = [];
    var seenG = {};
    doc.select("a[href*='/the-loai/']").forEach(function (a) {
        var href = String(a.attr("href") || "").trim();
        var t = String(a.text() || "").replace(/›/g, "").trim();
        if (!href || !t || seenG[href]) return;
        seenG[href] = true;
        genres.push({ title: t, input: href, script: "gen.js" });
    });

    var previewParas = [];
    doc.select(".chapter-content p").forEach(function (p) {
        if (previewParas.length >= 2) return;
        var pt = String(p.text() || "").trim();
        if (pt) previewParas.push(pt);
    });

    return Response.success({
        name: name,
        author: author || "Ẩn danh",
        description: previewParas.join("<br>"),
        detail: "Số chương: " + chapCount,
        host: BASE_URL,
        genres: genres
    });
}
