function execute() {
    return Response.success([
        { title: "Mới cập nhật", input: "/", script: "gen.js" },
        { title: "Tiếng Anh", input: "/language/english/", script: "gen.js" },
        { title: "Full Color", input: "/tag/full-color/", script: "gen.js" },
        { title: "Uncensored", input: "/tag/uncensored/", script: "gen.js" }
    ]);
}
