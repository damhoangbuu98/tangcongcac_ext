load('config.js');

function execute(url) {
    var chId = extractMangaId(url);
    if (!chId) return Response.error("Không tìm thấy mã chương MangaDex: " + url);
    var res = apiGet(API_BASE + "/at-home/server/" + chId);
    if (!res.ok) return Response.error("HTTP " + res.status);
    var json = res.json();
    var baseUrl = json && json.baseUrl ? json.baseUrl : "";
    var chapter = json && json.chapter ? json.chapter : null;
    if (!baseUrl || !chapter || !chapter.hash) {
        return Response.error("Không lấy được máy chủ ảnh của chương");
    }
    var useSaver = typeof QUALITY !== "undefined" && String(QUALITY).indexOf("data-saver") >= 0;
    var files = (useSaver && Array.isArray(chapter.dataSaver) && chapter.dataSaver.length > 0)
        ? chapter.dataSaver
        : (chapter.data || []);
    var mode = (useSaver && files === chapter.dataSaver) ? "data-saver" : "data";
    if (!files || files.length === 0) {
        return Response.error("Chương không có ảnh nào");
    }
    var images = [];
    for (var i = 0; i < files.length; i++) {
        images.push(baseUrl + "/" + mode + "/" + chapter.hash + "/" + files[i]);
    }
    return Response.success(images);
}
