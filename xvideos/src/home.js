function execute() {
    return Response.success([
        { title: "Mới nhất", input: "/", script: "gen.js" },
        { title: "Hay nhất", input: "/best", script: "gen.js" },
        { title: "Tiếng Việt", input: "/lang/vietnamese", script: "gen.js" },
        { title: "Tag Việt Nam", input: "/tags/vietnamese", script: "gen.js" }
    ]);
}
