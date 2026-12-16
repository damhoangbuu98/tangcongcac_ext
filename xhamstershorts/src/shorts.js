load('config.js');

// A shorts tab: `input` is a page path ("/shorts/best", "/shorts/newest", "/categories/<slug>/shorts",
// "/tags/<slug>/shorts") or a full link. `page` is "" on the first call, then the number from data2.
// Every listing puts its shorts in a `videoThumbProps` array (45 per page, 100 pages) and the pager in
// `paginationProps.pageLinkTemplate` = the same path + "/{#}".
function execute(input, page) {
    let path = String(input || "").trim() || "/shorts/best";
    if (path.indexOf("http") === 0) path = toPath(path);
    if (path.charAt(0) !== "/") path = "/" + path;
    let pageNumber = parseInt(page, 10) || 1;

    let cut = path.indexOf("?");
    let base = (cut >= 0 ? path.substring(0, cut) : path).replace(/\/+$/, "");
    let query = cut >= 0 ? path.substring(cut) : "";
    let url = BASE_URL + base + (pageNumber > 1 ? "/" + pageNumber : "") + query;

    let response = fetchPage(url);
    // 404 = past the last page: an empty list, not an error.
    if (response.status === 404) return Response.success([], "");
    if (!response.ok) return Response.error("HTTP " + response.status);
    let text = response.text();
    let state = parseInitials(text);
    if (!state) return Response.error("Không đọc được danh sách video ngắn");

    let list = mapThumbList(findThumbList(state));
    let items = [];
    for (let i = 0; i < list.length; i++) {
        if (list[i].type === "short") items.push(list[i]);
    }
    let next = "";
    if (items.length > 0) {
        let last = /"(?:lastPageNumber|maxPages)":(\d+)/.exec(text);
        if (last) {
            if (pageNumber < parseInt(last[1], 10)) next = String(pageNumber + 1);
        } else if (items.length >= 20) {
            next = String(pageNumber + 1);
        }
    }
    return Response.success(items, next);
}
