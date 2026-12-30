load('config.js');

function execute() {
    var c = defaultCountry();
    var list = [
        ["Tất cả", "0"],
        ["Nghệ thuật", "1301"],
        ["Kinh doanh", "1321"],
        ["Hài hước", "1303"],
        ["Giáo dục", "1304"],
        ["Hư cấu & Truyện kể", "1483"],
        ["Lịch sử", "1487"],
        ["Sức khoẻ & Thể chất", "1512"],
        ["Âm nhạc", "1310"],
        ["Tin tức", "1489"],
        ["Tôn giáo & Tâm linh", "1314"],
        ["Khoa học", "1533"],
        ["Xã hội & Văn hoá", "1324"],
        ["Thể thao", "1545"],
        ["Công nghệ", "1318"],
        ["Tội phạm có thật", "1488"]
    ];
    return Response.success(list.map(function (g) {
        return { title: g[0], input: c + "|" + g[1], script: "gen.js" };
    }));
}
