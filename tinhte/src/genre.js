load('config.js');

function execute() {
    var res = apiFetch("forums/");
    if (!res.ok) return Response.error("HTTP " + res.status);
    var json = res.json();
    var forums = (json && Array.isArray(json.forums)) ? json.forums : [];
    var items = [];
    for (var i = 0; i < forums.length; i++) {
        var f = forums[i];
        if (!f.forum_id || !f.forum_title) continue;
        items.push({
            title: f.forum_title,
            input: "forum:" + f.forum_id,
            script: "gen.js"
        });
    }
    return Response.success(items);
}
