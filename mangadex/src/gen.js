load('config.js');

function execute(input, page) {
    var offset = parseInt(page || "0", 10);
    if (isNaN(offset) || offset < 0) offset = 0;
    var limit = 20;
    var langs = selectedLanguages();
    var params = [
        "limit=" + limit,
        "offset=" + offset,
        "includes[]=cover_art",
        "hasAvailableChapters=true",
        contentRatingsQuery()
    ];

    if (input === "vi_latest") {
        params.push("availableTranslatedLanguage[]=vi");
        params.push("order[latestUploadedChapter]=desc");
    } else {
        var lq = langQuery(langs);
        if (lq) params.push(lq);
        if (input === "followed") {
            params.push("order[followedCount]=desc");
        } else if (input === "rating") {
            params.push("order[rating]=desc");
        } else if (input === "completed") {
            params.push("status[]=completed");
            params.push("order[followedCount]=desc");
        } else if (String(input).indexOf("tag:") === 0) {
            var tagId = String(input).substring(4);
            params.push("includedTags[]=" + encodeURIComponent(tagId));
            params.push("order[followedCount]=desc");
        } else {
            params.push("order[latestUploadedChapter]=desc");
        }
    }

    var url = API_BASE + "/manga?" + params.join("&");
    var res = apiGet(url);
    if (!res.ok) return Response.error("HTTP " + res.status);
    var json = res.json();
    var items = mapMangaList(json);
    var total = typeof json.total === "number" ? json.total : 0;
    var nextOffset = offset + limit;
    var next = (items.length >= limit && nextOffset < total && nextOffset < 10000) ? String(nextOffset) : null;
    return Response.success(items, next);
}
