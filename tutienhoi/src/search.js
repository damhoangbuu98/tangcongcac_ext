load('config.js');

// Serves the search box (Vietnamese or original Chinese title) and every listing tab (input is a site path
// such as "/tu-tien?sort=popular"). `page` is "" / "1" for the first page, then the number from data2.
function execute(query, page) {
    query = String(query || "").trim();
    let pageNumber = parseInt(page, 10) || 1;

    let url;
    if (query.indexOf("/") === 0) {
        url = BASE_URL + query;
    } else {
        if (!query) return Response.success([], "");
        url = BASE_URL + "/tim-kiem/" + encodeURIComponent(query);
    }
    if (pageNumber > 1) url += (url.indexOf("?") < 0 ? "?" : "&") + "page=" + pageNumber;

    let response = fetchPage(url);
    if (response.status === 404) return Response.success([], "");
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = parsePage(response.text());

    // A search without results still lists popular films below the notice.
    if (doc.select(".tp-search-miss").size() > 0) return Response.success([], "");

    let items = parseCards(doc);
    let hasNext = items.length > 0 && doc.select("a[rel=next]").size() > 0;
    return Response.success(items, hasNext ? String(pageNumber + 1) : "");
}
