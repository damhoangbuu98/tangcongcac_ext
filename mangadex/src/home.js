function execute() {
    return Response.success([
        { title: "Mới cập nhật", input: "latest", script: "gen.js" },
        { title: "Theo dõi nhiều", input: "followed", script: "gen.js" },
        { title: "Đánh giá cao", input: "rating", script: "gen.js" },
        { title: "Tiếng Việt mới", input: "vi_latest", script: "gen.js" },
        { title: "Đã hoàn thành", input: "completed", script: "gen.js" }
    ]);
}
