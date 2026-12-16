load('config.js');

// Search box:
// - a video link or id opens that video;
// - a channel link or @handle lists the channel's Shorts tab;
// - "#tag" lists the hashtag's Shorts tab;
// - any other text searches YouTube with the "Shorts" filter.
// `page` is empty on the first call, then the `data2` returned before.
function execute(query, page) {
    let state = parseState(page);
    if (state) return shortsContinuation(state, 3);
    let text = String(query || "").trim();
    if (!text) return Response.success([], "");
    if (String(page || "").trim() && !/^1?$/.test(String(page).trim())) return Response.success([], "");

    let id = videoId(text);
    if (id) {
        let loaded = loadOembed(id);
        if (!loaded.error) return Response.success([itemFromOembed(id, loaded.info)], "");
        // A plain 11-letter word looks like an id: search it as text instead.
        if (isLink(text)) return Response.error(loaded.error);
    }

    let channel = channelPath(text);
    if (channel) return shortsPage(WEB_URL + channel + "/shorts");

    let tag = /^#([^\s#]+)$/.exec(text);
    if (tag) return shortsPage(WEB_URL + "/hashtag/" + encodeURIComponent(tag[1].toLowerCase()) + "/shorts");

    return shortsPage(WEB_URL + "/results?search_query=" + encodeURIComponent(text) + "&sp=" + SHORTS_FILTER);
}

// "/@handle", "/channel/UC…", "/c/name" or "/user/name" from a channel link or a bare "@handle".
function channelPath(text) {
    let match = /youtube\.com\/(@[^\/?#\s]+|channel\/UC[A-Za-z0-9_-]{22}|c\/[^\/?#\s]+|user\/[^\/?#\s]+)/i.exec(text);
    if (match) return "/" + match[1];
    let handle = /^(@[A-Za-z0-9._-]{3,30})$/.exec(text);
    return handle ? "/" + handle[1] : "";
}
