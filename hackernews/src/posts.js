load('config.js');

function escapeHtml(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function execute(url, page) {
    var id = extractItemId(url);
    if (!id) return Response.error("Không tìm thấy id bài viết Hacker News: " + url);
    var res = fetch(ALGOLIA_BASE + "/items/" + id, { timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var item = res.json();
    if (!item || !item.id) return Response.error("Không đọc được bài viết");

    var opParts = [];
    if (item.title) opParts.push("<h3>" + escapeHtml(item.title) + "</h3>");
    if (item.url) opParts.push('<p>Link bài gốc: <a href="' + escapeHtml(item.url) + '">' + escapeHtml(item.url) + "</a></p>");
    if (item.text) opParts.push(String(item.text));

    var posts = [{
        id: String(item.id),
        floor: "#1",
        url: BASE_URL + "/item?id=" + item.id,
        is_op: true,
        time: item.created_at_i ? String(item.created_at_i) : "",
        content: opParts.join("\n"),
        content_format: "html",
        likes: typeof item.points === "number" ? item.points : 0,
        user: { name: item.author || "Ẩn danh" }
    }];

    var floor = 2;
    function walk(children, parentFloor, parentUser) {
        if (!Array.isArray(children)) return;
        for (var i = 0; i < children.length; i++) {
            var c = children[i];
            if (!c || !c.text) continue;
            var myFloor = "#" + floor;
            floor++;
            var pObj = {
                id: String(c.id || floor),
                floor: myFloor,
                url: BASE_URL + "/item?id=" + (c.id || item.id),
                is_op: false,
                time: c.created_at_i ? String(c.created_at_i) : "",
                content: String(c.text),
                content_format: "html",
                user: { name: c.author || "Ẩn danh" }
            };
            if (parentFloor && parentUser) {
                pObj.reply_to = { floor: parentFloor, user: parentUser };
            }
            posts.push(pObj);
            if (posts.length >= 250) return;
            walk(c.children, myFloor, c.author || "Ẩn danh");
            if (posts.length >= 250) return;
        }
    }
    walk(item.children, "", "");

    return Response.success({
        posts: posts,
        page: 1,
        total_pages: 1
    }, "");
}
