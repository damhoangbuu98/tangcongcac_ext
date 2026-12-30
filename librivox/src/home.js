function execute() {
    return Response.success([
        { title: "Tất cả sách nói", input: "all", script: "gen.js" },
        { title: "Phiêu lưu", input: "genre:Adventure", script: "gen.js" },
        { title: "Trinh thám", input: "genre:Mystery", script: "gen.js" },
        { title: "Khoa học viễn tưởng", input: "genre:Science Fiction", script: "gen.js" },
        { title: "Lịch sử", input: "genre:History", script: "gen.js" },
        { title: "Triết học", input: "genre:Philosophy", script: "gen.js" },
        { title: "Truyện thiếu nhi", input: "genre:Children's Fiction", script: "gen.js" }
    ]);
}
