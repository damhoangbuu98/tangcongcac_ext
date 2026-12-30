function execute() {
    return Response.success([
        { title: "Mới cập nhật", input: "latest", script: "gen.js" },
        { title: "Phim bộ", input: "ds:phim-bo", script: "gen.js" },
        { title: "Phim lẻ", input: "ds:phim-le", script: "gen.js" },
        { title: "Hoạt hình", input: "ds:hoat-hinh", script: "gen.js" },
        { title: "TV Shows", input: "ds:tv-shows", script: "gen.js" },
        { title: "Phim Vietsub", input: "ds:phim-vietsub", script: "gen.js" },
        { title: "Thuyết minh", input: "ds:phim-thuyet-minh", script: "gen.js" }
    ]);
}
