load('config.js');

// The stream behind the player is an HLS playlist whose segments are PNG-packed TS (TSPIX002), so AVPlayer
// cannot play it natively and the app cannot decode it either. Declare `embed` so the app skips sniffing and
// opens the player page straight in its embed web view (the page decodes the PNG segments itself via hls.js).
// `watch.php` answers 403 without a qmhsex.app Referer, hence the explicit Referer header.
function execute(data) {
    let payload;
    try {
        payload = JSON.parse(data);
    } catch (error) {
        payload = { watch: data };
    }
    let watch = absoluteUrl(String(payload.watch || "").trim());
    if (!watch || watch.indexOf("http") !== 0) return Response.error("Thiếu link trình phát");

    let origin = originOf(watch);
    return Response.success({
        type: "webview",
        data: JSON.stringify({ data: watch, host: origin, embed: watch }),
        host: origin,
        headers: { "Referer": BASE_URL + "/" }
    });
}
