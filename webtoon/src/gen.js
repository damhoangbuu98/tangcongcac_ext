load('config.js');

function execute(input, page) {
    var path = String(input || "/en/originals");
    var url = /^https?:/i.test(path) ? path : (BASE_URL + path);
    var res = fetch(url, { headers: wtHeaders(), timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var items = parseWebtoonList(res.html());
    return Response.success(items, "");
}
