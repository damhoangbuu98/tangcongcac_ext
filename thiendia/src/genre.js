load('config.js');
load('xf.js');

// "Thể loại" = mọi box của diễn đàn (trang chủ), chạm ⇒ danh sách chủ đề của box (`list.js`) hoặc các box con của box
// cha (`explore.js`: Gái Gọi theo quận, Ăn Chơi 3 miền, Góc Chị Em, Truyện Sex…).
function execute() {
    var page = loadPage(BASE_URL + '/forums/');
    if (page.error) return page.error;
    var data = [];
    var seen = {};
    boardGroups(page.doc).forEach(function (group) {
        group.items.forEach(function (item) {
            if (!item.action || seen[item.link]) return;
            seen[item.link] = true;
            data.push({
                title: item.name.replace(/^↳ /, ''),
                input: item.link,
                script: item.action.script || 'list.js'
            });
        });
    });
    return Response.success(data);
}
