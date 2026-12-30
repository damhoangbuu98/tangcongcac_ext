load('config.js');

function execute(url) {
    var id = extractPodcastId(url);
    if (!id) return Response.error("Không tìm thấy mã podcast từ: " + url);
    var lu = lookupPodcast(id);
    if (lu.error) return Response.error(lu.error);
    var p = lu.info;
    if (!p.feedUrl) return Response.error("Podcast này không công khai RSS feed");

    var rssRes = fetch(p.feedUrl, { timeout: 20000 });
    if (!rssRes.ok) return Response.error("HTTP " + rssRes.status + " khi tải RSS");
    var xml = rssRes.text();

    var episodes = [];
    var itemRe = /<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi;
    var match;
    while ((match = itemRe.exec(xml)) !== null) {
        var block = match[1];
        var encMatch = /<enclosure\b[^>]*>/i.exec(block);
        if (!encMatch) continue;
        var audioUrl = extractAttr(encMatch[0], "url").split("#")[0];
        if (!audioUrl) continue;
        var title = extractTag(block, "title") || ("Tập " + (episodes.length + 1));
        var dur = extractTag(block, "itunes:duration");
        episodes.push({
            name: title,
            url: audioUrl,
            host: BASE_URL,
            description: dur || ""
        });
    }

    if (episodes.length === 0) return Response.error("Không tìm thấy tập audio nào trong RSS");
    episodes.reverse();
    return Response.success(episodes);
}
