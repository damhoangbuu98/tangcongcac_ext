load('config.js');
load('xf.js');

// Trang khám phá.
// - Không có `input` (Trang chủ của nguồn): các khối chuyên mục của trang chủ, mỗi khối một section `board_list`
//   (chạm box ⇒ danh sách chủ đề), cuối là "Bài mới" tự nạp (`list.js`, cuộn tiếp).
// - Có `input` (box cha — trang danh mục): các box con (`.node` và lưới `a.gfCompact-item`) thành section `board_list`;
//   trang nào vừa có box con vừa có chủ đề (Góc Chị Em, Truyện Sex) thì thêm section `thread_list` cho phần chủ đề.
function execute(input) {
    if (!input) {
        var home = loadPage(BASE_URL + '/forums/');
        if (home.error) return home.error;
        var sections = boardGroups(home.doc).map(function (group, i) {
            return { id: 'boards_' + i, type: 'board_list', title: group.title, items: group.items };
        });
        sections.push({ id: 'whats_new', type: 'thread_list', title: 'Bài mới', script: 'list.js', input: BASE_URL + '/whats-new/posts/' });
        return Response.success(sections);
    }
    var url = absUrl(input);
    var page = loadPage(url);
    if (page.error) return page.error;
    var doc = page.doc;
    var boards = [];
    var seen = {};
    function add(item) {
        if (!item || seen[item.link]) return;
        seen[item.link] = true;
        boards.push(item);
    }
    boardGroups(doc).forEach(function (group) {
        group.items.forEach(add);
    });
    compactItems(doc).forEach(add);
    var sections = [];
    if (boards.length) {
        sections.push({
            id: 'boards',
            type: 'board_list',
            title: cleanText(doc.select('h1.p-title-value').text()) || 'Box con',
            items: boards
        });
    }
    var hasThreads = doc.select('.structItem--thread').size() > 0
        || doc.select('.tdpg-card').size() > 0
        || doc.select('.gfCard').size() > 0;
    if (hasThreads) {
        sections.push({ id: 'threads', type: 'thread_list', title: 'Chủ đề', script: 'list.js', input: url });
    }
    if (!sections.length) {
        return Response.error(SITE_NAME + ': không đọc được box con hay chủ đề nào ở trang này: ' + url);
    }
    return Response.success(sections);
}
