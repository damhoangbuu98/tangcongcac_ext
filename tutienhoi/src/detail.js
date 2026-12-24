load('config.js');

function durationText(seconds) {
    let minutes = Math.round((Number(seconds) || 0) / 60);
    if (minutes <= 0) return "";
    let hours = Math.floor(minutes / 60);
    minutes = minutes % 60;
    return (hours > 0 ? hours + " giờ " : "") + (minutes > 0 ? minutes + " phút" : "");
}

function execute(url) {
    let slug = filmSlug(url);
    if (!slug) return Response.error("Link phim không hợp lệ");
    let response = fetchPage(detailUrl(slug));
    if (!response.ok) return Response.error("HTTP " + response.status);
    let text = response.text();
    let movie = readMovie(pageData(text));
    if (!movie) return Response.error("Không đọc được thông tin phim");
    let doc = parsePage(text);
    let parts = seriesParts(movie);

    let info = [];
    let version = (movie.versions || [])[0] || {};
    if (plainText(version.title)) info.push("Tên gốc: " + plainText(version.title));
    if (movie.finish_state === "finished") info.push("Trạng thái: Hoàn tất");
    if (movie.episodes_available) {
        let total = movie.total_episodes > movie.episodes_available ? "/" + movie.total_episodes : "";
        info.push("Số tập: " + movie.episodes_available + total);
    }
    if (parts.length > 1) {
        let partTotal = (movie.part_info && movie.part_info.total) || parts.length;
        info.push("Số phần: " + parts.length + (partTotal > parts.length ? "/" + partTotal : ""));
    }
    let duration = durationText(movie.duration_seconds);
    if (duration) info.push("Thời lượng: " + duration);
    let media = movie.vi_media || {};
    let voices = [];
    if (media.audio) voices.push("Thuyết minh");
    if (media.subtitle) voices.push("Phụ đề Việt");
    if (voices.length > 0) info.push("Bản dịch: " + voices.join(", "));

    let genres = [];
    let seen = {};
    (movie.genres || []).forEach(function (genre) {
        let path = toPath(plainText(genre.url));
        let title = plainText(genre.name);
        if (!title || !path || seen[path]) return;
        seen[path] = true;
        genres.push({ title: title, input: path, script: "search.js" });
    });

    let suggests = [];
    let related = parseCards(doc).filter(function (item) {
        return filmSlug(item.link) !== slug;
    }).slice(0, 24).map(function (item) {
        return { n: item.name, l: item.link, c: item.cover, d: item.description };
    });
    if (related.length > 0) suggests.push({ title: "Có thể bạn thích", input: JSON.stringify(related), script: "similar.js" });

    return Response.success({
        name: plainText(movie.title),
        author: "",
        cover: absoluteUrl(plainText(movie.cover_url)),
        description: plainText(movie.description) || doc.select(".tp-detail__desc").text() || plainText(movie.title),
        detail: info.join("<br>"),
        url: detailUrl(slug),
        type: "video",
        format: "series",
        ongoing: movie.finish_state !== "finished",
        nsfw: false,
        locale: "vi",
        genres: genres,
        suggests: suggests
    });
}
