load('config.js');

function execute(input, page) {
    var p = parseInt(page || "0", 10);
    if (isNaN(p) || p < 0) p = 0;
    var endpoint = "search";
    var tag = "front_page";
    if (input === "latest") {
        endpoint = "search_by_date";
        tag = "story";
    } else if (input === "ask_hn" || input === "show_hn" || input === "poll") {
        tag = input;
    }

    var url = ALGOLIA_BASE + "/" + endpoint + "?tags=" + tag + "&hitsPerPage=25&page=" + p;
    var res = fetch(url, { timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var json = res.json();
    var items = mapHits(json.hits || []);
    var nbPages = typeof json.nbPages === "number" ? json.nbPages : 1;
    var next = (p + 1 < nbPages && items.length > 0) ? String(p + 1) : "";
    return Response.success(items, next);
}
