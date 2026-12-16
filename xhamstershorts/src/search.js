load('config.js');

// Shorts-only source: the box takes a short link (full URL or "/shorts/<slug>"). xHamster has no
// shorts keyword search (its /search/ pages only list regular videos), so a keyword is not guessed.
function execute(query, page) {
    query = String(query || "").trim();
    if (!query || parseInt(page, 10) > 1) return Response.success([], "");
    if (!/\/shorts\/[^\/?#]+/.test(query)) {
        return Response.error("Tiện ích này chỉ xem Shorts: dán link https://xhamster.com/shorts/<slug> để mở video.");
    }

    let link = normalizeUrl(query);
    let short = fetchPage(link);
    if (!short.ok) return Response.error("HTTP " + short.status);
    let item = mapMoment(momentPropsOf(parseInitials(short.text())), link);
    if (!item) return Response.error("Không đọc được video ngắn");
    return Response.success([item], "");
}
