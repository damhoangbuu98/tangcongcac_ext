function execute() {
    return Response.success([
        { title: "Mới nhất", input: "recent", script: "gen.js" },
        { title: "Thủ thuật", input: "tag:2562", script: "gen.js" },
        { title: "AI - App - Dịch vụ", input: "forum:795", script: "gen.js" },
        { title: "Smartphone - Tablet", input: "forum:796", script: "gen.js" },
        { title: "Máy tính - Game", input: "forum:797", script: "gen.js" },
        { title: "Xe - Du lịch", input: "forum:798", script: "gen.js" },
        { title: "Sức khoẻ - Smartwatch", input: "forum:784", script: "gen.js" },
        { title: "DIY - Tool - Sửa nhà", input: "forum:793", script: "gen.js" },
        { title: "Điện tử tiêu dùng", input: "forum:293", script: "gen.js" }
    ]);
}
