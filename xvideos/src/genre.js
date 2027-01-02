function execute() {
    var tags = [
        ["Việt Nam", "/tags/vietnamese"],
        ["Nhật Bản", "/tags/japanese"],
        ["Châu Á", "/tags/asian"],
        ["1080p HD", "/tags/1080p"],
        ["Amateur", "/tags/amateur"],
        ["MILF", "/tags/milf"],
        ["Big Tits", "/tags/big-tits"],
        ["Anal", "/tags/anal"],
        ["Blowjob", "/tags/blowjob"],
        ["Cumshot", "/tags/cumshot"],
        ["Creampie", "/tags/creampie"],
        ["POV", "/tags/pov"],
        ["Hentai", "/tags/hentai"],
        ["Lesbian", "/tags/lesbian"],
        ["Threesome", "/tags/threesome"],
        ["60 FPS", "/tags/60fps"]
    ];
    var out = [];
    for (var i = 0; i < tags.length; i++) {
        out.push({ title: tags[i][0], input: tags[i][1], script: "gen.js" });
    }
    return Response.success(out);
}
