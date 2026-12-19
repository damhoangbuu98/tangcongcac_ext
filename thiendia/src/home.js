load('config.js');

// Tab của nguồn: "Bài viết mới" (chủ đề có bài mới nhất toàn diễn đàn) + vài box chính ⇒ `list.js` / `explore.js`.
function execute() {
    var tabs = [{ title: 'Bài viết mới', input: BASE_URL + '/whats-new/posts/', script: 'list.js' }];
    FEATURED_BOARDS.forEach(function (b) {
        tabs.push({ title: b[0], input: BASE_URL + b[1], script: b[2] });
    });
    return Response.success(tabs);
}
