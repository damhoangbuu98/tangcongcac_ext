function execute() {
    return Response.success([
        { title: "Originals", input: "/en/originals", script: "gen.js" },
        { title: "Hành động", input: "/en/genres/action?sortOrder=MANA", script: "gen.js" },
        { title: "Giả tưởng (Fantasy)", input: "/en/genres/fantasy?sortOrder=MANA", script: "gen.js" },
        { title: "Lãng mạn (Romance)", input: "/en/genres/romance?sortOrder=MANA", script: "gen.js" },
        { title: "Chính kịch (Drama)", input: "/en/genres/drama?sortOrder=MANA", script: "gen.js" },
        { title: "Hài hước (Comedy)", input: "/en/genres/comedy?sortOrder=MANA", script: "gen.js" },
        { title: "Kinh dị (Thriller)", input: "/en/genres/thriller?sortOrder=MANA", script: "gen.js" }
    ]);
}
