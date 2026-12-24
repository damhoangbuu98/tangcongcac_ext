load('config.js');

// The site hands its playlist only to its own player and packs the video segments in PNG files, which AVPlayer
// cannot play. Declare `embed` so the app opens the watch page itself instead of sniffing for a link.
// `#player` scrolls the page to the player.
function execute(data) {
    let watch = String(data || "").trim();
    if (!filmSlug(watch)) return Response.error("Thiếu link trang xem");
    watch = watch.replace(/#.*$/, "") + "#player";
    return Response.success({
        type: "webview",
        data: JSON.stringify({ data: watch, host: BASE_URL, embed: watch }),
        host: BASE_URL
    });
}
