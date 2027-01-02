load('config.js');

function execute(input, page) {
    var p = parseInt(page || "1", 10) || 1;
    var key = String(input || "all").trim();
    var lang = langQueryPrefix();
    var url = "";

    if (key === "all") {
        url = lang
            ? API_BASE + "/search?query=" + encodeURIComponent(lang.trim()) + "&page=" + p
            : API_BASE + "/galleries?page=" + p;
    } else if (key === "popular" || key === "popular-today" || key === "popular-week") {
        var q = lang ? lang.trim() : "pages:>0";
        url = API_BASE + "/search?query=" + encodeURIComponent(q) + "&sort=" + encodeURIComponent(key) + "&page=" + p;
    } else if (key.indexOf("tag:") === 0) {
        var tagQ = key.substring(4).trim();
        var fullQ = (tagQ.indexOf("language:") >= 0 ? tagQ : (lang + tagQ)).trim();
        url = API_BASE + "/search?query=" + encodeURIComponent(fullQ) + "&sort=popular&page=" + p;
    } else {
        url = API_BASE + "/search?query=" + encodeURIComponent((lang + key).trim()) + "&page=" + p;
    }

    var res = apiGet(url);
    if (!res.ok) return Response.error("HTTP " + res.status);
    var json = res.json();
    var items = mapGalleryList(json.result || []);
    var numPages = parseInt(json.num_pages || "1", 10) || 1;
    var next = (p < numPages && items.length > 0) ? String(p + 1) : null;
    return Response.success(items, next);
}
