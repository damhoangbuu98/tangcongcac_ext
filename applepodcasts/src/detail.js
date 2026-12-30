load('config.js');

function execute(url) {
    var id = extractPodcastId(url);
    if (!id) return Response.error("Không tìm thấy mã podcast từ: " + url);
    var lu = lookupPodcast(id);
    if (lu.error) return Response.error(lu.error);
    var p = lu.info;

    var desc = "";
    if (p.feedUrl) {
        var rssRes = fetch(p.feedUrl, { timeout: 15000 });
        if (rssRes.ok) {
            var xml = rssRes.text();
            var head = xml.split(/<item[\s>]/i)[0] || "";
            desc = extractTag(head, "description") || extractTag(head, "itunes:summary") || "";
        }
    }

    var info = [];
    if (p.primaryGenreName) info.push("Thể loại: " + p.primaryGenreName);
    if (p.trackCount) info.push("Số tập: " + p.trackCount);
    if (p.country) info.push("Quốc gia: " + p.country);

    var genres = (p.genres || []).filter(function (g) { return g !== "Podcasts"; }).map(function (g) {
        return { title: g, input: g, script: "search.js" };
    });

    return Response.success({
        name: p.collectionName || p.trackName || "Podcast",
        author: p.artistName || "",
        cover: p.artworkUrl600 || p.artworkUrl100 || "",
        description: desc,
        detail: info.join("<br>"),
        host: BASE_URL,
        genres: genres,
        suggests: p.artistName ? [{ title: "Cùng tác giả", input: p.artistName, script: "search.js" }] : []
    });
}
