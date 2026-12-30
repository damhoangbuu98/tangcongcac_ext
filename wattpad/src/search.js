load('config.js');

function execute(keyword, page) {
    var kw = String(keyword || "").trim();
    if (!kw) return Response.error("Thiếu từ khoá tìm kiếm");
    var directId = extractStoryId(kw);
    if (directId && kw.indexOf("wattpad.com") >= 0) {
        var r1 = fetch(API_V3 + "/stories/" + directId + "?fields=id,title,cover,description,completed,numParts,user(name,fullname),url", { headers: wpHeaders(), timeout: 15000 });
        if (!r1.ok) return Response.error("HTTP " + r1.status);
        return Response.success(mapStories([r1.json()]), "");
    }

    var p = parseInt(page || "1", 10);
    if (isNaN(p) || p < 1) p = 1;
    var limit = 20;
    var offset = (p - 1) * limit;
    var fields = "stories(id,title,cover,description,completed,numParts,user(name,fullname),url),nextUrl";
    var url = API_V3 + "/stories?limit=" + limit + "&offset=" + offset + "&query=" + encodeURIComponent(kw) + "&fields=" + encodeURIComponent(fields);
    var res = fetch(url, { headers: wpHeaders(), timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var json = res.json();
    var items = mapStories(json.stories || []);
    var next = (items.length >= limit && json.nextUrl) ? String(p + 1) : "";
    return Response.success(items, next);
}
