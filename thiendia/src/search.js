load('config.js');
load('xf.js');

// Tìm chủ đề theo tên (tìm kiếm XenForo, mới nhất trước). `page` = link trang kế của lượt trước (rỗng ⇒ trang đầu).
// Diễn đàn bắt đăng nhập / chặn Cloudflare ⇒ lỗi có "Mở link lỗi" (đăng nhập / qua thử thách trong trình duyệt của app).
// Từ khoá quá phổ biến ⇒ XenForo trả trang báo lỗi ("Tìm kiếm không thể hoàn thành…") ⇒ `loadPage` trả Response.error.
function execute(key, page) {
    var url = /^https?:\/\//i.test(String(page || ''))
        ? String(page)
        : BASE_URL + '/search/search?keywords=' + encodeURIComponent(String(key || '').trim()) + '&t=post&c%5Btitle_only%5D=1&o=date';
    var result = loadPage(url);
    if (result.error) return result.error;
    var doc = result.doc;
    var data = [];
    var seen = {};
    doc.select('.block-body li.block-row, ol.block-body > li').forEach(function (row) {
        var a = firstOf(row, '.contentRow-title a');
        if (!a) return;
        var link = threadBase(a.attr('href'));
        if (!link || seen[link]) return;
        seen[link] = true;
        var titleEl = firstOf(row, '.contentRow-title');
        var minor = firstOf(row, '.contentRow-minor');
        // Nhãn tiền tố nằm **trong** link kết quả ⇒ lấy nhãn rồi bỏ khỏi link trước khi đọc tên.
        var tags = labelTags(titleEl);
        titleEl.select('.label, .label-append').remove();
        var item = {
            name: tags + escapeHtml(cleanText(a.text())),
            link: link,
            host: BASE_URL,
            type: 'forum',
            author: cleanText(row.attr('data-author')) || cleanText(row.select('.contentRow-minor .username').text()),
            avatar: avatarOf(firstOf(row, '.contentRow-figure') || row),
            time: String(row.select('.contentRow-minor time').attr('data-timestamp') || ''),
            description: cleanText(row.select('.contentRow-snippet').text())
        };
        if (minor) {
            minor.select('li').forEach(function (li) {
                var m = /(?:Trả lời|Replies)\s*:\s*([\d.,KkMm]+)/.exec(cleanText(li.text()));
                if (m) item.replies = m[1];
            });
            var board = lastOf(minor, 'a[href*="/f/"], a[href*="/forums/"]');
            if (board) item.board = cleanText(board.text());
        }
        data.push(item);
    });
    return Response.success(data, data.length > 0 ? nextPageUrl(doc) : '');
}
