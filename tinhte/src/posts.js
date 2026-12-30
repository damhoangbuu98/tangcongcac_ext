load('config.js');

function execute(url, page) {
    var threadId = extractThreadId(url);
    if (!threadId) return Response.error("Không nhận ra mã chủ đề Tinh Tế từ: " + url);
    var p = parseInt(page || "1", 10);
    if (isNaN(p) || p < 1) p = 1;
    var limit = 20;

    var res = apiFetch("posts/&thread_id=" + threadId + "&page=" + p + "&limit=" + limit);
    if (!res.ok) return Response.error("HTTP " + res.status);
    var json = res.json();
    var rawPosts = (json && Array.isArray(json.posts)) ? json.posts : [];
    if (rawPosts.length === 0) return Response.error("Không có bài viết nào ở trang " + p);

    var posts = [];
    for (var i = 0; i < rawPosts.length; i++) {
        var rp = rawPosts[i];
        var floorNum = (p - 1) * limit + i + 1;
        var avatar = (rp.links && rp.links.poster_avatar) ? rp.links.poster_avatar : "";
        var postUrl = (rp.links && rp.links.permalink) ? rp.links.permalink : "";

        var bodyHtml = String(rp.post_body_html || "");
        bodyHtml = bodyHtml.replace(/<!--<link[^>]*>-->/g, "").trim();
        var isMarkdown = false;
        if (!bodyHtml && rp.post_body_plain_text) {
            bodyHtml = String(rp.post_body_plain_text);
            isMarkdown = false;
        }

        var atts = [];
        if (Array.isArray(rp.attachments)) {
            for (var j = 0; j < rp.attachments.length; j++) {
                var a = rp.attachments[j];
                if (a.attachment_is_inserted) continue;
                var aLink = (a.links && (a.links.permalink || a.links.thumbnail)) || "";
                if (!aLink) continue;
                atts.push({
                    type: a.attachment_is_video ? "video" : "image",
                    link: aLink,
                    name: a.filename || "image"
                });
            }
        }

        var badges = [];
        if (rp.user_is_admin) badges.push("Admin");
        else if (rp.user_is_moderator) badges.push("Mod");
        if (rp.poster_has_verified_badge) badges.push("Verified");

        posts.push({
            id: String(rp.post_id || floorNum),
            floor: "#" + floorNum,
            url: postUrl,
            is_op: !!rp.post_is_first_post,
            time: rp.post_create_date ? String(rp.post_create_date) : "",
            content: bodyHtml,
            content_format: isMarkdown ? "markdown" : "html",
            signature: String(rp.signature_plain_text || "").trim(),
            likes: parseInt(rp.post_reaction_total || rp.post_like_count || 0, 10) || 0,
            user: {
                id: rp.poster_user_id ? String(rp.poster_user_id) : "",
                name: rp.poster_username || "Ẩn danh",
                avatar: avatar,
                title: (rp.poster_rank && rp.poster_rank.rank_name) ? rp.poster_rank.rank_name : "",
                badges: badges
            },
            attachments: atts
        });
    }

    var links = json.links || {};
    var currentPage = parseInt(links.page || p, 10) || p;
    var totalPages = parseInt(links.pages || 1, 10) || 1;
    var next = (links.next || currentPage < totalPages) ? String(currentPage + 1) : "";

    return Response.success({
        posts: posts,
        page: currentPage,
        total_pages: totalPages,
        headers: { "Referer": BASE_URL + "/" }
    }, next);
}
