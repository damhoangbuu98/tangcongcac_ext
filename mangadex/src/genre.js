load('config.js');

function execute() {
    var res = apiGet(API_BASE + "/manga/tag");
    if (!res.ok) return Response.error("HTTP " + res.status);
    var json = res.json();
    var data = json && json.data ? json.data : [];
    var genres = [];
    for (var i = 0; i < data.length; i++) {
        var tag = data[i];
        var name = pickLocalized(tag.attributes && tag.attributes.name, ["vi", "en"]);
        if (!name || !tag.id) continue;
        genres.push({ title: name, input: "tag:" + tag.id, script: "gen.js" });
    }
    genres.sort(function (a, b) { return a.title.localeCompare(b.title); });
    return Response.success(genres);
}
