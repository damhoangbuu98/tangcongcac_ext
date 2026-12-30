load('config.js');

function execute() {
    var res = fetch(API_BASE + "/tags?per_page=30&page=1", { headers: devHeaders(), timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var tags = res.json() || [];
    var items = [];
    for (var i = 0; i < tags.length; i++) {
        var t = tags[i];
        if (!t || !t.name) continue;
        items.push({ title: "#" + t.name, input: "tag=" + encodeURIComponent(t.name), script: "gen.js" });
    }
    return Response.success(items);
}
