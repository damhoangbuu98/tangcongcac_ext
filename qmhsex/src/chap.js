load('config.js');

// The site's player is an iframe (`streamvl.online/watch.php?v=<md5>`) inside `#video > .screen`.
function playerIframe(doc) {
    let selectors = [
        "#video .screen iframe[src]",
        "#video iframe[src]",
        ".box-server iframe[src]",
        "iframe[src*='watch.php']"
    ];
    for (let i = 0; i < selectors.length; i++) {
        let src = String(doc.select(selectors[i]).first().attr("src") || "").trim();
        if (src && src.indexOf("about:") !== 0) return absoluteUrl(src);
    }
    return "";
}

function execute(url) {
    url = normalizeUrl(url);
    let response = fetchPage(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = parsePage(response.text());

    let watch = playerIframe(doc);
    if (!watch) return Response.error("Không tìm thấy trình phát của video");
    return Response.success([{ title: "Trình phát", data: JSON.stringify({ watch: watch }) }]);
}
