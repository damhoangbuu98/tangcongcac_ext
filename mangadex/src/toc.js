load('config.js');

function execute(url) {
    var id = extractMangaId(url);
    if (!id) return Response.error("Không tìm thấy mã truyện MangaDex từ: " + url);
    var langs = selectedLanguages();
    var showLang = langs.length !== 1;
    var langParam = langs.map(function (l) { return "translatedLanguage[]=" + encodeURIComponent(l); }).join("&");

    var chapters = [];
    var offset = 0;
    var limit = 100;
    var total = 1;

    while (offset < total && offset < 2000) {
        var feedUrl = API_BASE + "/manga/" + id + "/feed?limit=" + limit + "&offset=" + offset +
            "&order[volume]=asc&order[chapter]=asc&includeEmptyPages=0&" + contentRatingsQuery() +
            (langParam ? "&" + langParam : "");
        var res = apiGet(feedUrl);
        if (!res.ok) return Response.error("HTTP " + res.status);
        var json = res.json();
        total = typeof json.total === "number" ? json.total : 0;
        var list = json && json.data ? json.data : [];
        if (list.length === 0) break;

        for (var i = 0; i < list.length; i++) {
            var ch = list[i];
            var attr = ch.attributes || {};
            if (attr.externalUrl && !(attr.pages > 0)) continue;
            if (attr.pages === 0) continue;
            var label = "";
            if (attr.volume) label += "Tập " + attr.volume + " · ";
            label += attr.chapter ? ("Chương " + attr.chapter) : "Oneshot";
            if (attr.title) label += ": " + attr.title;
            if (showLang && attr.translatedLanguage) label += " [" + attr.translatedLanguage + "]";
            chapters.push({
                name: label,
                url: WEB_BASE + "/chapter/" + ch.id,
                host: WEB_BASE
            });
        }
        offset += limit;
        if (list.length < limit) break;
    }

    if (chapters.length === 0) {
        return Response.error("Không có chương nào cho ngôn ngữ đã chọn (thử đổi Ngôn ngữ chương trong Cấu hình tiện ích)");
    }
    return Response.success(chapters);
}
