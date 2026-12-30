load('config.js');

function execute(input, context) {
    var page = (input && input.page) || {};
    var rawUrl = String(page.url || "").trim();
    var rawTitle = String(page.title || "").trim();
    if (!rawUrl && !rawTitle) return Response.error("Thiếu trang Wikipedia cần đọc");

    var lang = wikiLang("");
    var title = rawTitle;
    var m = /^https?:\/\/([a-z-]+)\.wikipedia\.org\/wiki\/([^?#]+)/i.exec(rawUrl);
    if (m) {
        lang = m[1].toLowerCase();
        try { title = decodeURIComponent(m[2]).replace(/_/g, " "); } catch (e) { title = m[2].replace(/_/g, " "); }
    } else if (rawUrl && !/^https?:\/\//i.test(rawUrl)) {
        title = rawUrl;
    }
    if (!title) return Response.error("Không xác định được tiêu đề bài Wikipedia");

    var api = "https://" + lang + ".wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=true&redirects=1&titles=" +
        encodeURIComponent(title) + "&format=json&utf8=1";
    var res = fetch(api, { headers: wikiHeaders(), timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var json = res.json();
    var pages = (json && json.query && json.query.pages) ? json.query.pages : {};
    var keys = Object.keys(pages);
    if (keys.length === 0 || keys[0] === "-1") {
        return Response.error("Không tìm thấy bài viết: " + title);
    }
    var p = pages[keys[0]];
    var text = String(p.extract || "").trim();
    if (!text) return Response.error("Bài viết không có nội dung chữ");
    if (text.length > 8000) text = text.substring(0, 8000) + "\n…(đã rút gọn)";

    return Response.success({
        note: "Wikipedia (" + lang + ")",
        text: (p.title ? p.title + "\n\n" : "") + text
    });
}
