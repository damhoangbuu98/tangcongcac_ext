load('config.js');

function mapComment(c) {
    var html = String(c.body_html || "");
    var plain = Html.parse("<div>" + html + "</div>").text().replace(/\s+/g, " ").trim();
    var replies = Array.isArray(c.children) ? c.children.map(mapComment) : [];
    return {
        name: c.user ? (c.user.name || c.user.username || "Ẩn danh") : "Ẩn danh",
        avatar: c.user ? (c.user.profile_image_90 || c.user.profile_image || "") : "",
        content: plain,
        description: c.created_at || "",
        replies: replies
    };
}

function execute(input, page) {
    var id = String(input || "").trim();
    if (!id) return Response.success([], "");
    var res = fetch(API_BASE + "/comments?a_id=" + encodeURIComponent(id), { headers: devHeaders(), timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var list = res.json() || [];
    return Response.success(list.map(mapComment), "");
}
