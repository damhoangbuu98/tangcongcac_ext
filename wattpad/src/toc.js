load('config.js');

function execute(url) {
    var id = extractStoryId(url);
    if (!id) return Response.error("Không tìm thấy mã truyện Wattpad từ: " + url);
    var res = fetch(API_V3 + "/stories/" + id + "?fields=parts(id,title,url)", { headers: wpHeaders(), timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var json = res.json();
    var parts = (json && Array.isArray(json.parts)) ? json.parts : [];
    var data = [];
    for (var i = 0; i < parts.length; i++) {
        var part = parts[i];
        if (!part || !part.id) continue;
        data.push({
            name: String(part.title || ("Chương " + (i + 1))).trim(),
            url: BASE_URL + "/" + part.id,
            host: BASE_URL
        });
    }
    if (data.length === 0) return Response.error("Truyện chưa có chương nào");
    return Response.success(data);
}
