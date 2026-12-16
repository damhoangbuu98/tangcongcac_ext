// Tabs of the 精选 page; each category has its own path (www.douyin.com/jingxuan/<slug>).
function execute() {
    return Response.success([
        { title: "Tuyển chọn", input: "/jingxuan", script: "list.js" },
        { title: "Kịch ngắn", input: "/jingxuan/theater", script: "list.js" },
        { title: "Hoạt hình", input: "/jingxuan/acg", script: "list.js" },
        { title: "Âm nhạc", input: "/jingxuan/music", script: "list.js" },
        { title: "Phim ảnh", input: "/jingxuan/film", script: "list.js" },
        { title: "Game", input: "/jingxuan/game", script: "list.js" },
        { title: "Ẩm thực", input: "/jingxuan/food", script: "list.js" },
        { title: "Vlog", input: "/jingxuan/vlog", script: "list.js" },
        { title: "Động vật", input: "/jingxuan/animal", script: "list.js" },
        { title: "Kiến thức", input: "/jingxuan/knowledge", script: "list.js" },
        { title: "Thể thao", input: "/jingxuan/sports", script: "list.js" },
        { title: "Du lịch", input: "/jingxuan/travel", script: "list.js" },
        { title: "Mẹ và bé", input: "/jingxuan/child", script: "list.js" },
        { title: "Nông thôn", input: "/jingxuan/agriculture", script: "list.js" },
        { title: "Ô tô", input: "/jingxuan/car", script: "list.js" },
        { title: "Làm đẹp", input: "/jingxuan/beauty", script: "list.js" },
        { title: "Khoá học", input: "/jingxuan/course", script: "list.js" }
    ]);
}
