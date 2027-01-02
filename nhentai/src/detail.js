load('config.js');

function execute(url) {
    var gid = extractGalleryId(url);
    if (!gid) return Response.error("Không tìm thấy mã gallery nHentai: " + url);

    var res = apiGet(API_BASE + "/galleries/" + gid);
    if (!res.ok) return Response.error("HTTP " + res.status);
    var g = res.json();
    if (!g || !g.id) return Response.error("Không đọc được thông tin gallery #" + gid);

    var cdn = getCdnConfig();
    var imgHost = (cdn.image_servers && cdn.image_servers[0]) ? cdn.image_servers[0] : DEFAULT_IMG_SERVERS[0];
    var thumbHost = (cdn.thumb_servers && cdn.thumb_servers[0]) ? cdn.thumb_servers[0] : DEFAULT_THUMB_SERVER;
    var coverPath = g.cover && g.cover.path ? g.cover.path : (g.thumbnail && g.thumbnail.path ? g.thumbnail.path : "");
    var cover = coverPath ? ((g.cover ? imgHost : thumbHost) + "/" + String(coverPath).replace(/^\/+/, "")) : "";

    var artists = [];
    var parodies = [];
    var languages = [];
    var genres = [];
    var tags = g.tags || [];
    for (var i = 0; i < tags.length; i++) {
        var t = tags[i];
        if (!t || !t.name) continue;
        if (t.type === "artist") artists.push(t.name);
        else if (t.type === "parody") parodies.push(t.name);
        else if (t.type === "language") languages.push(t.name);
        if (t.type === "tag" || t.type === "category" || t.type === "parody") {
            genres.push({ title: t.name, input: "tag:\"" + t.name + "\"", script: "gen.js" });
        }
    }

    var titleObj = g.title || {};
    var name = titleObj.pretty || titleObj.english || titleObj.japanese || ("Gallery #" + g.id);
    var info = [
        "Mã: #" + g.id,
        "Số trang: " + (g.num_pages || 0),
        "Yêu thích: " + (g.num_favorites || 0)
    ];
    if (languages.length > 0) info.push("Ngôn ngữ: " + languages.join(", "));
    if (parodies.length > 0) info.push("Parody: " + parodies.join(", "));

    var descParts = [];
    if (titleObj.english && titleObj.english !== name) descParts.push(titleObj.english);
    if (titleObj.japanese && titleObj.japanese !== name) descParts.push(titleObj.japanese);

    var suggests = [];
    var relRes = apiGet(API_BASE + "/galleries/" + gid + "/related");
    if (relRes.ok) {
        try {
            var relJson = relRes.json();
            suggests = mapGalleryList(relJson.result || relJson || []).slice(0, 12);
        } catch (e) {}
    }

    return Response.success({
        name: name,
        author: artists.join(", ") || "Không rõ",
        cover: cover,
        description: descParts.join("<br>"),
        detail: info.join("<br>"),
        host: BASE_URL,
        genres: genres,
        suggests: suggests.length > 0 ? [{ title: "Liên quan", books: suggests }] : []
    });
}
