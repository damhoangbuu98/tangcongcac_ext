load('config.js');

function execute(input, page) {
    var offset = parseInt(page || "0", 10);
    if (isNaN(offset) || offset < 0) offset = 0;
    var limit = 20;
    var fields = "stories(id,title,cover,description,completed,numParts,user(name,fullname),url),nextUrl";

    var params = ["limit=" + limit, "offset=" + offset, "fields=" + encodeURIComponent(fields)];
    var key = String(input || "hot_vi");
    if (key === "hot_vi") {
        params.push("filter=hot");
        params.push("query=" + encodeURIComponent("truyện"));
    } else if (key === "new_vi") {
        params.push("filter=new");
        params.push("query=" + encodeURIComponent("truyện"));
    } else if (key === "hot_all") {
        params.push("filter=hot");
    } else if (key.indexOf("q:") === 0) {
        params.push("query=" + encodeURIComponent(key.substring(2)));
    } else {
        params.push("query=" + encodeURIComponent(key));
    }

    var url = API_V3 + "/stories?" + params.join("&");
    var res = fetch(url, { headers: wpHeaders(), timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var json = res.json();
    var items = mapStories(json.stories || []);
    var next = (items.length >= limit && json.nextUrl) ? String(offset + limit) : "";
    return Response.success(items, next);
}
