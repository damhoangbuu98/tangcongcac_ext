load('config.js');

// Categories come from the header menu (#main-nav) and the fuller footer menu (#footer-nav); dedupe by path.
function execute() {
    let response = fetchPage(BASE_URL + "/");
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = parsePage(response.text());
    let origin = originOf(BASE_URL);

    let genres = [];
    let seen = {};
    let menus = ["#main-nav .menu-item a", "#footer-nav .menu-item a", "#menu-footer .menu-item a"];
    for (let m = 0; m < menus.length; m++) {
        doc.select(menus[m]).forEach(function (el) {
            let href = String(el.attr("href") || "").trim();
            if (!href || href.charAt(0) === "#") return;
            if (href.indexOf("http") === 0 && href.indexOf(origin) !== 0) return;
            let path = toPath(href);
            let title = cleanText(el.text());
            if (!title || !path || path === "/" || seen[path]) return;
            seen[path] = true;
            genres.push({ title: title, input: path, script: "search.js" });
        });
    }
    if (genres.length === 0) return Response.error("Không đọc được danh sách thể loại");
    return Response.success(genres);
}
