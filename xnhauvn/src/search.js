load('config.js');

// Serves the search box (keyword) and every listing tab (input is a site path such as "/clip-sex-moi/"
// or "/the-loai/vietnam/"). `page` is "" / "1" for the first page, then the number from data2.
function listingUrl(path, pageNumber) {
    let clean = String(path || "").replace(/[?#].*$/, "").replace(/\/+$/, "");
    return BASE_URL + clean + (pageNumber > 1 ? "/" + pageNumber + "/" : "/");
}

// KVS search pagination is AJAX only: the same /search/ page with mode=async&function=get_block.
function searchBlockUrl(keyword, pageNumber) {
    let q = encodeURIComponent(keyword);
    return BASE_URL + "/search/?q=" + q
        + "&mode=async&function=get_block&block_id=list_videos_videos_list_search_result"
        + "&q=" + q + "&category_ids=&sort_by=&from_videos=" + pageNumber + "&from_albums=" + pageNumber;
}

function execute(query, page) {
    query = String(query || "").trim();
    let pageNumber = parseInt(page, 10) || 1;

    let url;
    let isKeyword = false;
    if (query.indexOf("/") === 0 || query.indexOf("http") === 0) {
        let path = query.indexOf("http") === 0 ? toPath(query) : query;
        url = listingUrl(path, pageNumber);
    } else {
        if (!query) return Response.success([], "");
        isKeyword = true;
        if (pageNumber <= 1) {
            url = BASE_URL + "/search/?q=" + encodeURIComponent(query);
        } else {
            url = searchBlockUrl(query, pageNumber);
        }
    }

    let response = fetchPage(url);
    // 404 = past the last page, or a keyword with no result: an empty list, not an error.
    if (response.status === 404) return Response.success([], "");
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = parsePage(response.text());

    // A keyword with no hits has no search-result block at all (only the "recommended" block), so
    // read the result block by id instead of every video card on the page.
    let items = isKeyword
        ? parseVideoList(doc, "#list_videos_videos_list_search_result_items .item")
        : parseVideoList(doc);
    let hasNext = items.length > 0 && hasNextPage(doc);
    return Response.success(items, hasNext ? String(pageNumber + 1) : "");
}
