load('config.js');

// Serves the search box (keyword) and every listing tab (input is a site path such as "/" or "/clip-sex/").
// `page` is "" / "1" for the first page, then the number from data2.
function listingUrl(path, pageNumber) {
    let parts = String(path || "").split("?");
    let clean = parts[0].replace(/\/+$/, "");
    let query = parts.length > 1 ? "?" + parts.slice(1).join("?") : "";
    return BASE_URL + clean + (pageNumber > 1 ? "/page/" + pageNumber + "/" : "/") + query;
}

function execute(query, page) {
    query = String(query || "").trim();
    let pageNumber = parseInt(page, 10) || 1;

    let url;
    if (query.indexOf("/") === 0 || query.indexOf("http") === 0) {
        let path = query.indexOf("http") === 0 ? toPath(query) : query;
        url = listingUrl(path, pageNumber);
    } else {
        if (!query) return Response.success([], "");
        let keyword = encodeURIComponent(query);
        url = BASE_URL + (pageNumber > 1 ? "/page/" + pageNumber + "/" : "/") + "?s=" + keyword;
    }

    let response = fetchPage(url);
    // 404 = past the last page, or a keyword with no result: an empty list, not an error.
    if (response.status === 404) return Response.success([], "");
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = parsePage(response.text());

    let items = parseVideoList(doc);
    let hasNext = items.length > 0 && nextPageUrl(doc) !== "";
    return Response.success(items, hasNext ? String(pageNumber + 1) : "");
}
