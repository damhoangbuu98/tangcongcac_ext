load('config.js');

// A list tab: `input` is a page path ("/hashtag/<tag>/shorts" or "/@handle/shorts") or a full youtube.com URL.
// `page` is empty on the first call, then the `data2` returned before (the continuation, as JSON).
function execute(input, page) {
    let state = parseState(page);
    if (state) return shortsContinuation(state, 3);
    let path = String(input || "").trim();
    let url = /^https?:\/\//i.test(path) ? path : WEB_URL + (path.charAt(0) === "/" ? "" : "/") + path;
    return shortsPage(url);
}
