load('config.js');

// One film (or one part of a series) is a single long video; its episodes are time marks in that video.
// The site's own `?ep=<n>` opens the video at the mark, so every episode still gets its own link.
function pushEpisodes(list, slug, numbers) {
    numbers.forEach(function (number) {
        list.push({ name: "Tập " + number, url: watchUrl(slug) + "?ep=" + number });
    });
}

function countUp(count) {
    let numbers = [];
    for (let i = 1; i <= count; i++) numbers.push(i);
    return numbers;
}

function execute(url) {
    let slug = filmSlug(url);
    if (!slug) return Response.error("Link phim không hợp lệ");
    let response = fetchPage(watchUrl(slug));
    if (!response.ok) return Response.error("HTTP " + response.status);
    let data = pageData(response.text());
    let movie = readMovie(data);
    if (!movie) return Response.error("Không đọc được danh sách tập");

    // Exact marks of the opened film; other parts only publish their episode count.
    let own = (readJson(data, "\"episodes\":[") || []).map(function (mark) {
        return mark && mark.no;
    }).filter(function (number) { return number > 0; });
    if (own.length === 0) own = countUp(movie.episodes_available || 0);

    let list = [];
    let parts = seriesParts(movie);
    let listed = parts.some(function (part) { return filmSlug(part.watch_url || part.detail_url) === slug; });
    if (parts.length > 1 && listed) {
        parts.forEach(function (part, index) {
            let partSlug = filmSlug(part.watch_url || part.detail_url);
            let numbers = partSlug === slug ? own : countUp(part.episodes_available || 0);
            list.push({ name: "Phần " + (part.part_number || index + 1), type: "section" });
            if (numbers.length > 0) pushEpisodes(list, partSlug, numbers);
            else list.push({ name: "Xem phim", url: watchUrl(partSlug) });
        });
    } else if (own.length > 0) {
        pushEpisodes(list, slug, own);
    } else {
        list.push({ name: "Xem phim", url: watchUrl(slug) });
    }
    return Response.success(list);
}
