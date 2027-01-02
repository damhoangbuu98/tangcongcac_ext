function execute() {
    var genres = [
        ["Japanese", "query:japanese"],
        ["Asian", "query:asian"],
        ["Hentai", "query:hentai"],
        ["4K Ultra HD", "query:4k"],
        ["1080p HD", "query:1080p"],
        ["60 FPS", "query:60fps"],
        ["VR Porn", "query:vr"],
        ["MILF", "query:milf"],
        ["Anal", "query:anal"],
        ["POV", "query:pov"],
        ["Amateur", "query:amateur"],
        ["Teen", "query:teen"],
        ["Lesbian", "query:lesbian"],
        ["Big Tits", "query:big tits"],
        ["Creampie", "query:creampie"],
        ["Public", "query:public"]
    ];
    var out = [];
    for (var i = 0; i < genres.length; i++) {
        out.push({ title: genres[i][0], input: genres[i][1], script: "gen.js" });
    }
    return Response.success(out);
}
