load('config.js');

function execute(input, page) {
    var parts = String(input || defaultCountry() + "|0").split("|");
    var country = parts[0] || defaultCountry();
    var genreId = parts[1] || "0";
    var url = ITUNES_URL + "/" + country + "/rss/toppodcasts/limit=50";
    if (genreId && genreId !== "0") url += "/genre=" + genreId;
    url += "/json";

    var res = fetch(url, { timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var json = res.json();
    var raw = json && json.feed && json.feed.entry ? json.feed.entry : [];
    var entries = Array.isArray(raw) ? raw : [raw];

    var items = [];
    for (var i = 0; i < entries.length; i++) {
        var e = entries[i];
        if (!e) continue;
        var pid = e.id && e.id.attributes ? e.id.attributes["im:id"] : "";
        var title = e["im:name"] ? e["im:name"].label : "";
        if (!pid || !title) continue;
        var imgs = e["im:image"] || [];
        var cover = imgs.length > 0 ? imgs[imgs.length - 1].label : "";
        var author = e["im:artist"] ? e["im:artist"].label : "";
        var cat = e.category && e.category.attributes ? e.category.attributes.label : "";
        var summary = e.summary ? e.summary.label : "";
        var desc = [];
        if (cat) desc.push(cat);
        if (summary) desc.push(String(summary).replace(/\s+/g, " ").trim().substring(0, 100));
        items.push({
            name: title,
            link: BASE_URL + "/" + country + "/podcast/id" + pid,
            cover: cover,
            author: author,
            description: desc.join(" · "),
            host: BASE_URL
        });
    }
    return Response.success(items, null);
}
