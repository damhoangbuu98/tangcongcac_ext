function execute() {
    return Response.success([
        { title: "Mới cập nhật", input: "all", script: "gen.js" },
        { title: "Phổ biến nhất", input: "popular", script: "gen.js" },
        { title: "Nổi bật hôm nay", input: "popular-today", script: "gen.js" },
        { title: "Tiếng Anh", input: "tag:language:english", script: "gen.js" }
    ]);
}
