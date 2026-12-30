load('config.js');

function execute(url) {
    var id = extractBookId(url);
    if (!id) return Response.error("Không tìm thấy mã sách LibriVox từ: " + url);
    var res = fetch(API_BASE + "?format=json&id=" + id + "&extended=1", { timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var json = res.json();
    var b = (json.books && json.books[0]) ? json.books[0] : null;
    if (!b) return Response.error("Không có dữ liệu sách nói");

    var info = [];
    if (b.language) info.push("Ngôn ngữ: " + b.language);
    if (b.totaltime) info.push("Tổng thời lượng: " + b.totaltime);
    if (b.num_sections) info.push("Số chương: " + b.num_sections);
    if (b.copyright_year) info.push("Năm: " + b.copyright_year);

    var genres = (b.genres || []).map(function (g) {
        return { title: g.name, input: "genre:" + g.name, script: "gen.js" };
    });

    return Response.success({
        name: b.title || "LibriVox",
        author: formatAuthors(b.authors),
        description: String(b.description || ""),
        detail: info.join("<br>"),
        host: BASE_URL,
        genres: genres,
        suggests: genres.length > 0 ? [{ title: "Cùng thể loại (" + genres[0].title + ")", input: genres[0].input, script: "gen.js" }] : []
    });
}
