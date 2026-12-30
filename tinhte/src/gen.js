load('config.js');

function execute(input, page) {
    var p = parseInt(page || "1", 10);
    if (isNaN(p) || p < 1) p = 1;
    var limit = 20;
    var target = String(input || "recent");

    if (target === "recent") {
        var recRes = apiFetch("threads/recent&limit=" + limit + "&page=" + p);
        if (!recRes.ok) return Response.error("HTTP " + recRes.status);
        var recJson = recRes.json();
        var ids = (recJson.threads || []).map(function (t) { return t.thread_id; }).filter(Boolean);
        var items = mapThreads(hydrateThreads(ids));
        var next = (ids.length >= limit) ? String(p + 1) : "";
        return Response.success(items, next);
    }

    var query = "";
    if (target.indexOf("tag:") === 0) {
        query = "tags/" + encodeURIComponent(target.substring(4)) + "/&limit=" + limit + "&page=" + p;
    } else if (target.indexOf("forum:") === 0) {
        query = "threads/&forum_id=" + encodeURIComponent(target.substring(6)) + "&limit=" + limit + "&page=" + p;
    } else {
        query = "threads/&limit=" + limit + "&page=" + p;
    }

    var res = apiFetch(query);
    if (!res.ok) return Response.error("HTTP " + res.status);
    var json = res.json();
    var rawList = target.indexOf("tag:") === 0 ? (json.tagged || []) : (json.threads || []);
    var mapped = mapThreads(rawList);
    var hasNext = json.links && json.links.next ? String(p + 1) : "";
    return Response.success(mapped, hasNext);
}
