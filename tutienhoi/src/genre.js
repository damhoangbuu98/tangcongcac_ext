load('config.js');

function execute() {
    let response = fetchPage(BASE_URL + "/categories");
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = parsePage(response.text());

    let genres = [];
    let seen = {};
    doc.select("a.tp-cat").forEach(function (el) {
        let path = toPath(el.attr("href"));
        let title = el.select("strong").text();
        if (!title || !path || seen[path]) return;
        seen[path] = true;
        genres.push({ title: title, input: path, script: "search.js" });
    });
    if (genres.length === 0) return Response.error("Không đọc được danh sách thể loại");
    return Response.success(genres);
}
