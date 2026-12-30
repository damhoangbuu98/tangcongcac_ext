load('config.js');

function execute() {
    var genres = [];
    var res = fetch(BASE_URL + "/the-loai", { timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var json = res.json();
    var list = (json && json.data && json.data.items) ? json.data.items : (Array.isArray(json) ? json : []);
    for (var i = 0; i < list.length; i++) {
        var g = list[i];
        if (!g || !g.slug || !g.name) continue;
        genres.push({ title: g.name, input: "tl:" + g.slug, script: "gen.js" });
    }
    return Response.success(genres);
}
