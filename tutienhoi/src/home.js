function execute() {
    return Response.success([
        { title: "Mới cập nhật", input: "/browse?sort=updated", script: "search.js" },
        { title: "Xem nhiều", input: "/browse?sort=popular", script: "search.js" },
        { title: "Xếp hạng tuần", input: "/bang-xep-hang?period=week", script: "search.js" },
        { title: "Phim phần", input: "/phim-phan?sort=updated", script: "search.js" },
        { title: "Phim lẻ", input: "/phim-le?sort=updated", script: "search.js" },
        { title: "Đã hoàn thành", input: "/phim-hoan-thanh?sort=updated", script: "search.js" }
    ]);
}
