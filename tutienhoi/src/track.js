load('config.js');

// The site hands its playlist only to its own player and packs the video segments in PNG files, which AVPlayer
// cannot play, so the site's player has to run. This small page (same origin as the site through `host`) loads
// the watch page in a frame and shows nothing but its player.
//
// The app first opens the page in a hidden web view to look for a media link (up to 20 seconds). There is none
// it could use, so there the page goes to an address that fails at once and the app moves on to embedding.
function playerPage(watch) {
    let css = "html,body{margin:0!important;padding:0!important;background:#000!important;overflow:hidden!important}"
        + "body *:not(:has(#player)):not(#player):not(#player *){display:none!important}"
        + "body *:has(#player){display:block!important;position:static!important;margin:0!important;padding:0!important;"
        + "border:0!important;width:auto!important;max-width:none!important;transform:none!important;filter:none!important;"
        + "backdrop-filter:none!important;-webkit-backdrop-filter:none!important;perspective:none!important;"
        + "contain:none!important;container-type:normal!important;will-change:auto!important;animation:none!important;"
        + "overflow:visible!important;opacity:1!important}"
        + "#player{position:fixed!important;inset:0!important;width:100%!important;height:100%!important;"
        + "max-width:none!important;max-height:none!important;margin:0!important;border:0!important;"
        + "border-radius:0!important;aspect-ratio:auto!important;background:#000!important}"
        // Fill the frame whatever its shape; the video itself is letterboxed (object-fit: contain).
        + "#player .ds-art-player,#player .ds-art-player__mount,#player .art-video-player{width:100%!important;"
        + "height:100%!important;max-width:none!important;max-height:none!important;aspect-ratio:auto!important;"
        + "border-radius:0!important}";
    let script = "(function(){"
        + "var h=window.webkit&&window.webkit.messageHandlers;"
        + "if(h&&h.fbNetCapture){location.href='https://127.0.0.1:1/';return}"
        + "var f=document.createElement('iframe');"
        + "f.allow='autoplay; fullscreen; encrypted-media';f.allowFullscreen=true;f.src=" + JSON.stringify(watch) + ";"
        + "document.body.appendChild(f);"
        // The frame gets a new document when the site moves on to the next part, so keep checking.
        + "setInterval(function(){try{"
        + "var d=f.contentDocument;if(!d||!d.head||d.URL==='about:blank'||d.getElementById('fb-only-player'))return;"
        + "var s=d.createElement('style');s.id='fb-only-player';s.textContent=" + JSON.stringify(css) + ";"
        + "d.head.appendChild(s);f.style.visibility='visible'"
        + "}catch(e){f.style.visibility='visible'}},50)"
        + "})()";
    return "<html><head><meta name=\"viewport\" content=\"width=device-width,initial-scale=1,viewport-fit=cover\">"
        + "<style>html,body{margin:0;height:100%;background:#000;overflow:hidden}"
        + "iframe{position:fixed;inset:0;width:100%;height:100%;border:0;visibility:hidden}</style></head>"
        + "<body><script>" + script + "</script></body></html>";
}

function execute(data) {
    let watch = String(data || "").trim();
    if (!filmSlug(watch)) return Response.error("Thiếu link trang xem");
    return Response.success({
        type: "webview",
        data: JSON.stringify({ data: playerPage(watch), host: BASE_URL }),
        host: BASE_URL
    });
}
