load('config.js');

function execute(url) {
    let slug = filmSlug(url);
    if (!slug) return Response.error("Link tập không hợp lệ");
    let match = /[?&]ep=(\d+)/.exec(url);
    return Response.success([
        { title: "Tu Tiên Hội", data: watchUrl(slug) + (match ? "?ep=" + match[1] : "") }
    ]);
}
