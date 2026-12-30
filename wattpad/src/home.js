function execute() {
    return Response.success([
        { title: "Truyện Việt nổi bật", input: "hot_vi", script: "gen.js" },
        { title: "Mới cập nhật", input: "new_vi", script: "gen.js" },
        { title: "Ngôn tình", input: "q:ngôn tình", script: "gen.js" },
        { title: "Tiên hiệp", input: "q:tiên hiệp", script: "gen.js" },
        { title: "Xuyên không", input: "q:xuyên không", script: "gen.js" },
        { title: "Trinh thám", input: "q:trinh thám", script: "gen.js" },
        { title: "Học đường", input: "q:học đường", script: "gen.js" },
        { title: "Quốc tế nổi bật", input: "hot_all", script: "gen.js" }
    ]);
}
