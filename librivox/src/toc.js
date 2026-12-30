load('config.js');

function execute(url) {
    var id = extractBookId(url);
    if (!id) return Response.error("Không tìm thấy mã sách LibriVox từ: " + url);
    var res = fetch(API_BASE + "?format=json&id=" + id + "&extended=1", { timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var json = res.json();
    var b = (json.books && json.books[0]) ? json.books[0] : null;
    var sections = (b && Array.isArray(b.sections)) ? b.sections : [];
    var chapters = [];
    for (var i = 0; i < sections.length; i++) {
        var s = sections[i];
        if (!s || !s.listen_url) continue;
        chapters.push({
            name: String(s.title || ("Section " + (s.section_number || (i + 1)))).trim(),
            url: String(s.listen_url).trim(),
            host: BASE_URL
        });
    }
    if (chapters.length === 0) return Response.error("Sách chưa có file audio");
    return Response.success(chapters);
}
