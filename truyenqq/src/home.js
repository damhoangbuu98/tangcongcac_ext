load('config.js');

function execute() {
    return Response.success([
        { title: "Mới cập nhật", input: "/truyen-moi-cap-nhat", script: "gen.js" },
        { title: "Top ngày", input: "/top-ngay", script: "gen.js" },
        { title: "Top tuần", input: "/top-tuan", script: "gen.js" },
        { title: "Top tháng", input: "/top-thang", script: "gen.js" },
        { title: "Truyện hoàn thành", input: "/truyen-hoan-thanh", script: "gen.js" },
        { title: "Yêu thích", input: "/truyen-yeu-thich", script: "gen.js" }
    ]);
}
