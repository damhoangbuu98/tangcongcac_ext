function execute() {
    var sections = [
        ["Tin mới nhất", "tin-moi-nhat"],
        ["Thời sự", "thoi-su"],
        ["Thế giới", "the-gioi"],
        ["Pháp luật", "phap-luat"],
        ["Kinh doanh", "kinh-doanh"],
        ["Công nghệ", "cong-nghe"],
        ["Xe", "xe"],
        ["Văn hóa", "van-hoa"],
        ["Giải trí", "giai-tri"],
        ["Thể thao", "the-thao"],
        ["Giáo dục", "giao-duc"],
        ["Sức khỏe", "suc-khoe"],
        ["Du lịch", "du-lich"],
        ["Nhịp sống trẻ", "nhip-song-tre"]
    ];
    return Response.success(sections.map(function (s) {
        return { title: s[0], input: s[1], script: "gen.js" };
    }));
}
