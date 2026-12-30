load('config.js');

function execute(url) {
    var id = extractMangaId(url);
    if (!id) return Response.error("Không tìm thấy mã truyện MangaDex từ: " + url);
    var res = apiGet(API_BASE + "/manga/" + id + "?includes[]=cover_art&includes[]=author&includes[]=artist");
    if (!res.ok) return Response.error("HTTP " + res.status);
    var json = res.json();
    var m = json && json.data ? json.data : null;
    if (!m) return Response.error("Không có dữ liệu truyện");
    var attr = m.attributes || {};

    var authors = [];
    var rels = m.relationships || [];
    for (var i = 0; i < rels.length; i++) {
        if ((rels[i].type === "author" || rels[i].type === "artist") && rels[i].attributes && rels[i].attributes.name) {
            if (authors.indexOf(rels[i].attributes.name) < 0) authors.push(rels[i].attributes.name);
        }
    }

    var genres = [];
    var tags = attr.tags || [];
    for (var j = 0; j < tags.length; j++) {
        var tName = pickLocalized(tags[j].attributes && tags[j].attributes.name, ["vi", "en"]);
        if (tName && tags[j].id) {
            genres.push({ title: tName, input: "tag:" + tags[j].id, script: "gen.js" });
        }
    }

    var statusMap = {
        "ongoing": "Đang tiến hành",
        "completed": "Hoàn thành",
        "hiatus": "Tạm ngưng",
        "cancelled": "Đã huỷ"
    };
    var detailParts = [];
    if (statusMap[attr.status]) detailParts.push("Trạng thái: " + statusMap[attr.status]);
    if (attr.year) detailParts.push("Năm: " + attr.year);
    if (attr.originalLanguage) detailParts.push("Ngôn ngữ gốc: " + String(attr.originalLanguage).toUpperCase());
    if (attr.lastChapter) detailParts.push("Chương mới nhất: " + attr.lastChapter);

    var desc = pickLocalized(attr.description, ["vi", "en"]).replace(/\n/g, "<br>");
    var suggests = [];
    if (genres.length > 0) {
        suggests.push({ title: "Cùng thể loại (" + genres[0].title + ")", input: genres[0].input, script: "gen.js" });
    }

    return Response.success({
        name: pickTitle(attr),
        author: authors.join(", "),
        cover: pickCover(m),
        description: desc,
        detail: detailParts.join("<br>"),
        ongoing: attr.status === "ongoing",
        host: WEB_BASE,
        genres: genres,
        suggests: suggests
    });
}
