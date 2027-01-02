function execute() {
    var genres = [
        ["Doujinshi", "/category/doujinshi/"],
        ["Manga", "/category/manga/"],
        ["Western", "/category/western/"],
        ["Big Breasts", "/tag/big-breasts/"],
        ["MILF", "/tag/milf/"],
        ["Full Color", "/tag/full-color/"],
        ["Uncensored", "/tag/uncensored/"],
        ["Ahegao", "/tag/ahegao/"],
        ["Stockings", "/tag/stockings/"],
        ["Glasses", "/tag/glasses/"],
        ["Schoolgirl Uniform", "/tag/schoolgirl-uniform/"],
        ["Yuri", "/tag/yuri/"],
        ["Yaoi", "/tag/yaoi/"],
        ["English", "/language/english/"],
        ["Japanese", "/language/japanese/"],
        ["Chinese", "/language/chinese/"]
    ];
    var out = [];
    for (var i = 0; i < genres.length; i++) {
        out.push({ title: genres[i][0], input: genres[i][1], script: "gen.js" });
    }
    return Response.success(out);
}
