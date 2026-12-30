function execute() {
    return Response.success([
        { title: "Trang chủ (Front Page)", input: "front_page", script: "gen.js" },
        { title: "Mới nhất", input: "latest", script: "gen.js" },
        { title: "Ask HN", input: "ask_hn", script: "gen.js" },
        { title: "Show HN", input: "show_hn", script: "gen.js" },
        { title: "Bình chọn (Polls)", input: "poll", script: "gen.js" }
    ]);
}
