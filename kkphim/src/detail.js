load('config.js');

function execute(url) {
    var slug = extractSlug(url);
    if (!slug) return Response.error("Không tìm thấy mã phim từ: " + url);
    var res = fetch(BASE_URL + "/phim/" + slug, { timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var json = res.json();
    var m = json && json.movie ? json.movie : null;
    if (!m) return Response.error("Không có thông tin phim");

    var info = [];
    if (m.origin_name) info.push("Tên gốc: " + m.origin_name);
    if (m.episode_current) info.push("Tình trạng: " + m.episode_current + (m.episode_total ? " / " + m.episode_total : ""));
    if (m.time) info.push("Thời lượng: " + m.time);
    if (m.quality || m.lang) info.push("Chất lượng: " + [m.quality, m.lang].filter(Boolean).join(" · "));
    if (m.year) info.push("Năm: " + m.year);

    var genres = (m.category || []).map(function (c) {
        return { title: c.name, input: "tl:" + c.slug, script: "gen.js" };
    });

    return Response.success({
        name: m.name || m.origin_name || slug,
        author: (m.director || []).filter(Boolean).join(", ") || ((m.country || []).map(function (c) { return c.name; }).join(", ")),
        cover: resolveImg(m.poster_url || m.thumb_url),
        description: String(m.content || ""),
        detail: info.join("<br>"),
        ongoing: m.status === "ongoing",
        host: BASE_URL,
        genres: genres,
        suggests: genres.length > 0 ? [{ title: "Cùng thể loại (" + genres[0].title + ")", input: genres[0].input, script: "gen.js" }] : []
    });
}
