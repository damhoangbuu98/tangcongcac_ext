function execute() {
    return Response.success([
        { title: "Mới nhất", input: "order:latest", script: "gen.js" },
        { title: "Đánh giá cao", input: "order:top-rated", script: "gen.js" },
        { title: "Xem nhiều nhất", input: "order:most-popular", script: "gen.js" },
        { title: "4K Ultra HD", input: "query:4k", script: "gen.js" }
    ]);
}
