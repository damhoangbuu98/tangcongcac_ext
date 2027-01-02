function execute() {
    return Response.success([
        { title: "Truyện mới", input: "/danh-sach/truyen-moi", script: "gen.js" },
        { title: "Truyện sex hay", input: "/danh-sach/truyen-sex-hay", script: "gen.js" },
        { title: "Truyện hoàn thành", input: "/danh-sach/truyen-full", script: "gen.js" }
    ]);
}
