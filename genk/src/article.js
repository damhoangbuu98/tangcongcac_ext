load('config.js');

function execute(url) {
    var target = normalizeLink(url);
    var res = fetch(target, { timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var doc = res.html();
    var body = doc.select(".sp-detail-maincontent, .knc-content, .sp-detail-content, [data-role='content']").first();
    if (body.size() === 0) return Response.error("Không đọc được nội dung bài viết: " + target);

    var parts = [];
    var sapo = doc.select(".sp-sapo, .knc-sapo, h2.sapo").first().text().trim();
    if (sapo) parts.push("<p><strong>" + escapeHtml(sapo) + "</strong></p>");

    body.select("script, style, ins, .VCSortableInPreviewMode[type='RelatedNewsBox'], .VCSortableInPreviewMode[type='RelatedOneNews'], .link-source-detail").remove();
    body.select("p, h2, h3, h4, ul, ol, blockquote, figure, .VCSortableInPreviewMode").forEach(function (el) {
        var tag = String(el.tagName() || "").toLowerCase();
        if (tag === "p" && el.select("figure, figcaption").size() > 0) return;
        if (tag === "figure" || el.hasClass("VCSortableInPreviewMode")) {
            el.select("img").forEach(function (img) {
                var src = img.attr("data-original") || img.attr("data-src") || img.attr("src") || "";
                if (src && src.indexOf("data:") !== 0) {
                    var cap = el.select("figcaption, .PhotoCMS_Caption").first().text().trim();
                    parts.push("<figure><img src=\"" + escapeHtml(src) + "\">" + (cap ? "<figcaption>" + escapeHtml(cap) + "</figcaption>" : "") + "</figure>");
                }
            });
        } else if (["p", "h2", "h3", "h4", "ul", "ol", "blockquote"].indexOf(tag) >= 0) {
            var txt = el.text().trim();
            if (txt && (!sapo || txt !== sapo)) parts.push(el.outerHtml());
        }
    });

    var content = parts.join("\n");
    var hasImg = content.indexOf("<img") >= 0;
    var title = doc.select("h1.kbwc-title, .sp-title, h1").first().text().trim() || doc.select("meta[property='og:title']").attr("content");
    var author = doc.select(".kbwcm-author, .author").first().text().trim();
    var time = doc.select(".kbwcm-time, meta[property='article:published_time']").first().attr("data-time") ||
               doc.select("meta[property='article:published_time']").attr("content") || "";
    var kw = String(doc.select("meta[name='keywords']").attr("content") || "");
    var tags = kw ? kw.split(",").map(function (t) { return t.trim(); }).filter(Boolean).slice(0, 8) : [];

    return Response.success({
        name: title,
        author: author,
        cover: hasImg ? "" : String(doc.select("meta[property='og:image']").attr("content") || ""),
        time: time,
        source_name: "GenK",
        tags: tags,
        content: content,
        content_format: "html",
        headers: { "Referer": BASE_URL + "/" }
    });
}
