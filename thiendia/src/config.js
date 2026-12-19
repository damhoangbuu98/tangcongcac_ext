// Gốc trang + cấu hình chung của tiện ích Diễn đàn Thiên Địa (thiendia8.cc — XenForo 2.3, loại "forum" của Tàng Công Các).
// Diễn đàn hay đổi tên miền ⇒ đổi ở Cấu hình tiện ích › Tên miền (DOMAIN), không cần cài lại tiện ích.
// Phần bóc tách XenForo dùng chung nằm ở `xf.js` (bản riêng của Thiên Địa, gốc từ bản của voz/gvn).
var BASE_URL = 'https://thiendia8.cc';
try {
    if (typeof DOMAIN === 'string' && /^https?:\/\//i.test(DOMAIN)) BASE_URL = DOMAIN.replace(/\/+$/, '');
} catch (e) {}
var SITE_NAME = 'Thiên Địa';
var IMAGE_HEADERS = { 'Referer': BASE_URL + '/' };

// Tab danh sách cố định ở Trang chủ (ngoài "Bài viết mới"): [tên, đường dẫn box, script].
// Box cha chỉ có box con (Gái Gọi Hà Nội / Sài Gòn…) mở bằng `explore.js` để liệt kê các quận; box có chủ đề mở thẳng `list.js`.
var FEATURED_BOARDS = [
    ['Nhật Ký Mây Mưa', '/forums/nhat-ky-may-mua.247/', 'list.js'],
    ['Truyện Sex', '/forums/truyen-sex.273/', 'list.js'],
    ['Truyện Hentai', '/forums/truyen-hentai.299/', 'list.js'],
    ['Ảnh Sex/Nude', '/forums/anh-sex-nude.274/', 'list.js'],
    ['Chia Sẻ Phim/Clip Sex', '/forums/chia-se-phim-clip-sex.275/', 'list.js'],
    ['Góc Chị Em', '/forums/goc-chi-em-ladies-lounge.281/', 'list.js'],
    ['Gái Gọi Hà Nội', '/forums/gai-goi-ha-noi.187/', 'explore.js'],
    ['Gái Gọi Sài Gòn', '/forums/gai-goi-sai-gon.208/', 'explore.js']
];
