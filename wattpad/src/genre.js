function execute() {
    var tags = [
        "Ngôn tình", "Tiên hiệp", "Kiếm hiệp", "Xuyên không", "Trọng sinh",
        "Đô thị", "Huyền huyễn", "Khoa huyễn", "Trinh thám", "Kinh dị",
        "Học đường", "Light Novel", "Fanfic", "Đam mỹ", "Bách hợp",
        "Truyện ngắn", "Cổ đại", "Hài hước", "Romance", "Fantasy"
    ];
    return Response.success(tags.map(function (t) {
        return { title: t, input: "q:" + t, script: "gen.js" };
    }));
}
