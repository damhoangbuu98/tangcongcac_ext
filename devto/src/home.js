function execute() {
    return Response.success([
        { title: "Nổi bật tuần", input: "top=7", script: "gen.js" },
        { title: "Mới nhất", input: "state=fresh", script: "gen.js" },
        { title: "AI & LLM", input: "tag=ai", script: "gen.js" },
        { title: "JavaScript", input: "tag=javascript", script: "gen.js" },
        { title: "Python", input: "tag=python", script: "gen.js" },
        { title: "Mobile / iOS / Android", input: "tag=mobile", script: "gen.js" },
        { title: "DevOps", input: "tag=devops", script: "gen.js" },
        { title: "Top tháng", input: "top=30", script: "gen.js" }
    ]);
}
