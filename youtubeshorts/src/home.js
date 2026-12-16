// Tabs: Shorts tabs of popular hashtags (www.youtube.com/hashtag/<tag>/shorts), each checked to list Shorts while
// logged out (2026-12-16).
function execute() {
    let tags = [
        ["Nổi bật", "shorts"],
        ["Xu hướng", "xuhuong"],
        ["Hài", "hai"],
        ["Giải trí", "giaitri"],
        ["Ẩm thực", "amthuc"],
        ["Nấu ăn", "nauan"],
        ["Du lịch", "dulich"],
        ["Bóng đá", "bongda"],
        ["Âm nhạc", "music"],
        ["Nhảy", "dance"],
        ["K-pop", "kpop"],
        ["Anime", "anime"],
        ["Game", "gaming"],
        ["Mèo", "meo"],
        ["Chó", "dog"],
        ["Làm đẹp", "lamdep"],
        ["Học tiếng Anh", "learnenglish"],
        ["Thư giãn", "satisfying"]
    ];
    return Response.success(tags.map(function (tag) {
        return { title: tag[0], input: "/hashtag/" + tag[1] + "/shorts", script: "list.js" };
    }));
}
