load('config.js');

function execute() {
    var c = defaultCountry();
    return Response.success([
        { title: "BXH Podcast", input: c + "|0", script: "gen.js" },
        { title: "Công nghệ", input: c + "|1318", script: "gen.js" },
        { title: "Kinh doanh", input: c + "|1321", script: "gen.js" },
        { title: "Giáo dục", input: c + "|1304", script: "gen.js" },
        { title: "Xã hội & Văn hoá", input: c + "|1324", script: "gen.js" },
        { title: "Tin tức", input: c + "|1489", script: "gen.js" },
        { title: "Sức khoẻ", input: c + "|1512", script: "gen.js" },
        { title: "BXH Hoa Kỳ (US)", input: "us|0", script: "gen.js" }
    ]);
}
