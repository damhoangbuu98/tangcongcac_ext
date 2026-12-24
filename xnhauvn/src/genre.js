load('config.js');

// Categories come from the /the-loai/ index (header + footer menus repeat the same paths); dedupe by path.
function execute() {
    let response = fetchPage(BASE_URL + "/the-loai/");
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = parsePage(response.text());

    let genres = [];
    let seen = {};
    doc.select("a[href*='/the-loai/']").forEach(function (el) {
        let href = String(el.attr("href") || "").trim();
        if (!href) return;
        let path = toPath(href);
        // Only category pages like /the-loai/vietnam/ (not /the-loai/ itself or /the-loai/?group=...).
        if (!/^\/the-loai\/[^\/?#]+\/?$/.test(path)) return;
        let key = path.replace(/\/+$/, "");
        if (seen[key]) return;
        let title = cleanText(el.text());
        if (!title) return;
        seen[key] = true;
        genres.push({ title: title, input: key + "/", script: "search.js" });
    });
    if (genres.length === 0) return Response.error("Không đọc được danh sách thể loại");
    return Response.success(genres);
}
