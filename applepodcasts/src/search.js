load('config.js');

function execute(keyword, page) {
    var kw = String(keyword || "").trim();
    if (!kw) return Response.error("Thiếu từ khoá tìm kiếm");
    var country = defaultCountry();
    var directId = extractPodcastId(kw);
    var url = "";
    if (directId && kw.indexOf("apple.com") >= 0) {
        url = ITUNES_URL + "/lookup?id=" + directId + "&entity=podcast";
    } else {
        url = ITUNES_URL + "/search?media=podcast&country=" + country + "&term=" + encodeURIComponent(kw) + "&limit=30";
    }

    var res = fetch(url, { timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var json = res.json();
    var results = (json && Array.isArray(json.results)) ? json.results : [];
    var items = [];
    for (var i = 0; i < results.length; i++) {
        var r = results[i];
        if (!r || !r.collectionId || !r.collectionName) continue;
        var desc = [];
        if (r.primaryGenreName) desc.push(r.primaryGenreName);
        if (r.trackCount) desc.push(r.trackCount + " tập");
        items.push({
            name: r.collectionName,
            link: r.collectionViewUrl || (BASE_URL + "/" + country + "/podcast/id" + r.collectionId),
            cover: r.artworkUrl600 || r.artworkUrl100 || "",
            author: r.artistName || "",
            description: desc.join(" · "),
            host: BASE_URL
        });
    }
    return Response.success(items, null);
}
