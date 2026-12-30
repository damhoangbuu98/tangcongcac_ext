function execute() {
    var sections = [
        ["Trang chủ", ""],
        ["AI", "ai.chn"],
        ["Mobile", "mobile.chn"],
        ["Tin ICT", "tin-ict.chn"],
        ["Internet", "internet.chn"],
        ["Khám phá", "kham-pha.chn"],
        ["Apps - Game", "apps-games.chn"],
        ["Xe", "xe.chn"],
        ["Xem - Mua - Luôn", "xem-mua-luon.chn"]
    ];
    return Response.success(sections.map(function (s) {
        return { title: s[0], input: s[1], script: "gen.js" };
    }));
}
