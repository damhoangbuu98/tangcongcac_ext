load('config.js');

function execute(keyword, page) {
    var kw = String(keyword || "").trim();
    if (!kw) return Response.error("Thiếu tên tác phẩm cần tìm");
    var sid = extractSubjectId(kw);
    if (sid && kw.indexOf("bgm") >= 0) {
        var r1 = fetch(API_BASE + "/v0/subjects/" + sid, { headers: bgmHeaders(), timeout: 15000 });
        if (!r1.ok) return Response.error("HTTP " + r1.status);
        var s = r1.json();
        return Response.success([{
            name: s.name_cn || s.name || ("Subject " + sid),
            link: WEB_BASE + "/subject/" + sid,
            cover: (s.images && (s.images.medium || s.images.common)) || "",
            description: s.name || "",
            host: WEB_BASE
        }], "");
    }

    var p = parseInt(page || "1", 10);
    if (isNaN(p) || p < 1) p = 1;
    var limit = 20;
    var start = (p - 1) * limit;
    var url = API_BASE + "/search/subject/" + encodeURIComponent(kw) + "?responseGroup=small&max_results=" + limit + "&start=" + start;
    var res = fetch(url, { headers: bgmHeaders(), timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var json = res.json();
    var list = (json && Array.isArray(json.list)) ? json.list : [];
    var items = [];
    for (var i = 0; i < list.length; i++) {
        var it = list[i];
        if (!it || !it.id) continue;
        var title = it.name_cn || it.name || "";
        if (!title) continue;
        items.push({
            name: title,
            link: WEB_BASE + "/subject/" + it.id,
            cover: (it.images && (it.images.medium || it.images.common)) || "",
            description: it.name && it.name !== title ? it.name : (it.air_date || ""),
            host: WEB_BASE
        });
    }
    var total = typeof json.results === "number" ? json.results : 0;
    return Response.success(items, (items.length >= limit && start + limit < total) ? String(p + 1) : "");
}
