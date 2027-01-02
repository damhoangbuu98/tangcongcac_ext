function execute() {
    var tags = [
        ["Full Color", "tag:\"full color\""],
        ["Uncensored", "tag:\"uncensored\""],
        ["Translated", "tag:\"translated\""],
        ["Big Breasts", "tag:\"big breasts\""],
        ["Sole Female", "tag:\"sole female\""],
        ["Sole Male", "tag:\"sole male\""],
        ["MILF", "tag:\"milf\""],
        ["Yuri", "tag:\"yuri\""],
        ["Yaoi", "tag:\"yaoi\""],
        ["Schoolgirl Uniform", "tag:\"schoolgirl uniform\""],
        ["Stockings", "tag:\"stockings\""],
        ["Glasses", "tag:\"glasses\""],
        ["Swimsuit", "tag:\"swimsuit\""],
        ["Maid", "tag:\"maid\""],
        ["Elf", "tag:\"elf\""],
        ["Demon Girl", "tag:\"demon girl\""],
        ["English", "tag:language:english"],
        ["Japanese", "tag:language:japanese"],
        ["Chinese", "tag:language:chinese"]
    ];
    var list = [];
    for (var i = 0; i < tags.length; i++) {
        list.push({ title: tags[i][0], input: tags[i][1], script: "gen.js" });
    }
    return Response.success(list);
}
