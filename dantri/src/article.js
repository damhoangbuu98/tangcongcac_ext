load('config.js');

function execute(url) {
    var target = normalizeLink(url);
    var res = fetch(target, { timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status + " " + target);
    var doc = res.html();
    var body = doc.select("[data-slot='content'], .singular-content").first();
    if (body.size() === 0) return Response.error("Không đọc được nội dung bài viết: " + target);

    var parts = [];
    var sapo = doc.select("[data-slot='sapo'], .singular-sapo").first().text().trim();
    if (sapo) parts.push("<p><strong>" + escapeHtml(sapo) + "</strong></p>");

    body.select("script, style, ins, [data-module='related-news']").remove();
    body.children().forEach(function (child) {
        var tag = String(child.tagName() || "").toLowerCase();
        if (tag === "figure") {
            var img = child.select("img").first();
            var src = img.attr("data-src") || img.attr("src") || "";
            if (src && src.indexOf("data:") !== 0) {
                var cap = child.select("figcaption").first().text().trim();
                parts.push("<figure><img src=\"" + escapeHtml(src) + "\">" + (cap ? "<figcaption>" + escapeHtml(cap) + "</figcaption>" : "") + "</figure>");
            }
        } else if (["p", "h2", "h3", "h4", "ul", "ol", "blockquote", "table"].indexOf(tag) >= 0) {
            if (child.text().trim() || child.select("img").size() > 0) parts.push(child.outerHtml());
        } else if (tag === "div" && child.select("figure").size() > 0) {
            child.select("figure").forEach(function (f) {
                var im = f.select("img").first();
                var s = im.attr("data-src") || im.attr("src") || "";
                if (s && s.indexOf("data:") !== 0) {
                    var c = f.select("figcaption").first().text().trim();
                    parts.push("<figure><img src=\"" + escapeHtml(s) + "\">" + (c ? "<figcaption>" + escapeHtml(c) + "</figcaption>" : "") + "</figure>");
                }
            });
        }
    });

    var content = parts.join("\n");
    var hasImg = content.indexOf("<img") >= 0;
    var title = doc.select("h1[data-slot='title'], h1.title-page, h1").first().text().trim();
    var author = doc.select("a[rel='author'], .author-name").first().text().trim();
    var time = doc.select("time[datetime]").first().attr("datetime") || doc.select("meta[property='article:published_time']").attr("content") || "";
    var kw = String(doc.select("meta[name='keywords']").attr("content") || "");
    var tags = kw ? kw.split(",").map(function (t) { return t.trim(); }).filter(Boolean).slice(0, 8) : [];

    return Response.success({
        name: title,
        author: author,
        cover: hasImg ? "" : String(doc.select("meta[property='og:image']").attr("content") || ""),
        time: time,
        source_name: "Dân Trí",
        tags: tags,
        content: content,
        content_format: "html",
        headers: { "Referer": BASE_URL + "/" }
    });
}
