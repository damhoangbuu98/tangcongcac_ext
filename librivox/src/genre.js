function execute() {
    var list = [
        "Adventure", "Action & Adventure Fiction", "Biography", "Children's Fiction",
        "Classics", "Comedy", "Drama", "Fantasy", "General Fiction",
        "Historical Fiction", "History", "Horror", "Literary Fiction",
        "Mystery", "Philosophy", "Poetry", "Romance", "Science Fiction", "Short Stories"
    ];
    return Response.success(list.map(function (g) {
        return { title: g, input: "genre:" + g, script: "gen.js" };
    }));
}
