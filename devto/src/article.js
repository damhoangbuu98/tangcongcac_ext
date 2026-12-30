load('config.js');

function execute(url) {
    var m = /^https?:\/\/(?:www\.)?dev\.to\/([^/?#]+)\/([^/?#]+)/i.exec(String(url || "").trim());
    if (!m) return Response.error("Không nhận ra link bài DEV.to: " + url);
    var res = fetch(API_BASE + "/articles/" + encodeURIComponent(m[1]) + "/" + encodeURIComponent(m[2]), {
        headers: devHeaders(),
        timeout: 15000
    });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var a = res.json();
    if (!a || !a.title) return Response.error("Không có dữ liệu bài viết");

    var content = String(a.body_html || "");
    if (!content && a.body_markdown) {
        content = a.body_markdown;
    }

    return Response.success({
        name: a.title,
        author: a.user ? (a.user.name || a.user.username || "") : "",
        cover: a.cover_image || "",
        time: a.published_timestamp || a.published_at || "",
        edited_time: a.edited_at || "",
        source_name: "DEV Community",
        tags: Array.isArray(a.tags) ? a.tags : (Array.isArray(a.tag_list) ? a.tag_list : []),
        content: content,
        content_format: a.body_html ? "html" : "markdown",
        comments: a.id ? [{ title: "Bình luận (" + (a.comments_count || 0) + ")", input: String(a.id), script: "comment.js" }] : []
    });
}
