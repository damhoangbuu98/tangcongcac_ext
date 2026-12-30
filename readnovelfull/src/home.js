function execute() {
    return Response.success([
        { title: "Mới cập nhật", input: "/novel-list/latest-release-novel", script: "gen.js" },
        { title: "Truyện Hot", input: "/novel-list/hot-novel", script: "gen.js" },
        { title: "Phổ biến nhất", input: "/novel-list/most-popular-novel", script: "gen.js" },
        { title: "Đã hoàn thành", input: "/novel-list/completed-novel", script: "gen.js" }
    ]);
}
