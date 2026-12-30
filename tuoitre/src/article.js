load('config.js');

function execute(url) {
    var target = normalizeLink(url);
    var res = fetch(target, { timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status + " " + target);
    var doc = res.html();
    var body = doc.select(".detail-content").first();
    if (body.size() === 0) {
        return Response.error("Không đọc được nội dung bài viết: " + target);
    }

    var parts = [];
    var sapo = doc.select(".detail-sapo").first().text().trim();
    if (sapo) parts.push("<p><strong>" + escapeHtml(sapo) + "</strong></p>");

    body.select(".VCSortableInPreviewMode[type='RelatedNewsBox'], .VCSortableInPreviewMode[type='RelatedOneNews'], script, style, ins").remove();

    body.children().forEach(function (child) {
        var tag = String(child.tagName() || "").toLowerCase();
        if (tag === "figure") {
            var fig = buildFigure(child);
            if (fig) parts.push(fig);
        } else if (child.hasClass("VCSortableInPreviewMode")) {
            var type = String(child.attr("type") || "").toLowerCase();
            if (type === "photo") {
                var pfig = buildFigure(child);
                if (pfig) parts.push(pfig);
            } else if (type === "videostream") {
                var vsrc = child.attr("data-vid") || child.select("video").attr("src") || "";
                if (vsrc) {
                    if (vsrc.indexOf("//") === 0) vsrc = "https:" + vsrc;
                    else if (!/^https?:/i.test(vsrc)) vsrc = "https://hls.tuoitre.vn/" + vsrc.replace(/^\/+/, "");
                    parts.push('<video controls src="' + escapeHtml(vsrc) + '"></video>');
                }
            } else if (child.select("img").size() > 0) {
                var ifig = buildFigure(child);
                if (ifig) parts.push(ifig);
            }
        } else if (["p", "h2", "h3", "h4", "ul", "ol", "blockquote", "table"].indexOf(tag) >= 0) {
            if (child.text().trim() || child.select("img").size() > 0) {
                parts.push(child.outerHtml());
            }
        } else if (tag === "div" && child.select("figure, img").size() > 0) {
            child.select("figure").forEach(function (f) {
                var fig2 = buildFigure(f);
                if (fig2) parts.push(fig2);
            });
        }
    });

    var content = parts.join("\n");
    var hasMedia = content.indexOf("<img") >= 0 || content.indexOf("<video") >= 0;
    var title = doc.select("h1.detail-title").first().text().trim() || doc.select("meta[property='og:title']").attr("content");
    var author = doc.select(".author-info .name, .detail-author .name").first().text().trim();
    var time = doc.select(".detail-time time").first().attr("datetime") || doc.select("meta[property='article:published_time']").attr("content") || "";
    var category = doc.select(".detail-cate a").first().text().trim();

    var tags = [];
    doc.select(".detail-tab a.item").forEach(function (a) {
        var t = a.text().trim();
        if (t && tags.indexOf(t) < 0) tags.push(t);
    });

    return Response.success({
        name: title,
        author: author,
        cover: hasMedia ? "" : String(doc.select("meta[property='og:image']").attr("content") || ""),
        time: time,
        source_name: "Tuổi Trẻ" + (category ? " · " + category : ""),
        tags: tags.slice(0, 8),
        content: content,
        content_format: "html",
        headers: { "Referer": BASE_URL + "/" }
    });
}

function buildFigure(el) {
    var img = el.select("img").first();
    var src = img.attr("data-original") || img.attr("data-src") || img.attr("src") || "";
    src = String(src).trim();
    if (!src || src.indexOf("data:") === 0) return "";
    if (src.indexOf("//") === 0) src = "https:" + src;
    var cap = el.select("figcaption, .PhotoCMS_Caption").first().text().trim();
    return "<figure><img src=\"" + escapeHtml(src) + "\">" + (cap ? "<figcaption>" + escapeHtml(cap) + "</figcaption>" : "") + "</figure>";
}
