load('config.js');

// Plays in YouTube's embedded player (`webview`). The embed page is asked first, with the same Referer the app will
// send, so a video that cannot play there (embedding turned off, age check, removed, "confirm you're not a bot")
// shows YouTube's own reason instead of a black page.
// `embed` makes apps that know it open the player at once; older apps try `data` headless first (no media link is
// found there because the player needs the Referer) and then embed it. The Referer header must reach the embedded
// page: without it the player shows error 153, with a youtube.com Referer error 152-4.
function execute(data) {
    let id = videoId(data);
    if (!id) return Response.error("Không đọc được mã video YouTube trong link");
    let problem = embedProblem(id);
    if (problem) return Response.error(problem);
    let page = embedUrl(id);
    return Response.success({
        type: "webview",
        data: JSON.stringify({ data: page, host: WEB_URL, embed: page }),
        headers: { "Referer": APP_REFERER }
    });
}
