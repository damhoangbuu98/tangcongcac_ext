load('config.js');

function execute(keyword, page) {
    var kw = String(keyword || "").trim();
    if (!kw) return Response.error("Thiếu từ khoá tìm kiếm");
    var p = parseInt(page || "1", 10);
    if (isNaN(p) || p < 1) p = 1;
    var limit = 20;

    var res = apiFetch("search/threads", {
        method: "POST",
        body: { q: kw, limit: String(limit), page: String(p) }
    });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var json = res.json();
    var raw = (json && Array.isArray(json.threads)) ? json.threads : [];
    var ids = raw.map(function (t) { return t.thread_id; }).filter(Boolean);
    if (ids.length === 0) return Response.success([], "");
    var items = mapThreads(hydrateThreads(ids));
    var next = (ids.length >= limit) ? String(p + 1) : "";
    return Response.success(items, next);
}
