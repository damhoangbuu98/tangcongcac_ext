load('config.js');
load('xf.js');

// Danh sách chủ đề của một box / "Bài viết mới": `url` = trang đầu, `page` = link trang kế do lượt trước trả (rỗng ⇒ trang
// đầu). Đọc cả ba kiểu danh sách của Thiên Địa (`.structItem--thread`, card gái gọi `.tdpg-card`, card truyện `.gfCard`).
// Token trang kế = link nút "Tiếp" của thanh trang.
function execute(url, page) {
    var target = /^https?:\/\//i.test(String(page || '')) ? String(page) : absUrl(url);
    var result = loadPage(target);
    if (result.error) return result.error;
    var doc = result.doc;
    var template = String(doc.select('html').attr('data-template') || '');
    var data = threadItems(doc);
    if (data.length === 0 && template === 'thiendia_dating_forum') {
        return Response.error(SITE_NAME + ': "Hẹn Hò" là trang hồ sơ hẹn hò, không phải danh sách chủ đề. Bấm "Mở link lỗi" để mở trong trình duyệt: ' + target);
    }
    var next = data.length > 0 ? nextPageUrl(doc) : '';
    return Response.success(data, next);
}
