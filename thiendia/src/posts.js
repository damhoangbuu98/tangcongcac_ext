load('config.js');
load('xf.js');

// Một trang của chủ đề (hợp đồng `posts.js`): `url` = link chủ đề (link trang / bài / latest đều được — quy về link gốc),
// `page` = số trang ("" ⇒ 1). Trả `{ posts, page, total_pages, headers }` + token trang kế = số trang kế.
// Đọc cả `article.message--post` (bài thường) lẫn `article.message--article` (bài đầu chủ đề kiểu bài viết, vd Truyện Sex).
function execute(url, page) {
    var base = threadBase(url);
    if (!base) return Response.error('Không nhận ra link chủ đề: ' + url);
    var n = parseInt(page, 10);
    if (!n || n < 1) n = 1;
    var pageUrl = base + (n > 1 ? 'page-' + n : '');
    var result = loadPage(pageUrl);
    if (result.error) return result.error;
    var doc = result.doc;
    var info = pageInfo(doc);
    // Trang vượt tổng (chủ đề bị xoá bớt bài) ⇒ diễn đàn trả trang cuối; ghi đúng số trang thật.
    var current = info.current || n;
    var starter = threadStarter(doc);
    var posts = [];
    doc.select('article.message--post, article.message--article').forEach(function (article) {
        var post = postItem(article, starter);
        if (post) posts.push(post);
    });
    if (posts.length === 0 && doc.select('article.message').size() === 0) {
        return Response.error('Không đọc được bài nào ở trang ' + n + ': ' + pageUrl);
    }
    return Response.success({
        posts: posts,
        page: current,
        total_pages: info.total,
        headers: IMAGE_HEADERS
    }, current < info.total ? String(current + 1) : '');
}
