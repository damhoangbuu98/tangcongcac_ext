function execute() {
    var sections = [
        ["Tin mới nhất", "tin-moi-nhat"],
        ["Thời sự", "thoi-su"],
        ["Thế giới", "the-gioi"],
        ["Kinh doanh", "kinh-doanh"],
        ["Sức mạnh số", "suc-manh-so"],
        ["Xe++", "o-to-xe-may"],
        ["Giải trí", "giai-tri"],
        ["Thể thao", "the-thao"],
        ["Giáo dục", "giao-duc"],
        ["Sức khỏe", "suc-khoe"],
        ["Đời sống", "doi-song"],
        ["Pháp luật", "phap-luat"]
    ];
    return Response.success(sections.map(function (s) {
        return { title: s[0], input: s[1], script: "gen.js" };
    }));
}
