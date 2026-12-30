load('config.js');

function execute(slug, page) {
    var url = slug ? (BASE_URL + "/" + slug) : (BASE_URL + "/");
    var res = fetch(url, { timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var items = parseNewsItems(res.html());
    return Response.success(items, "");
}
