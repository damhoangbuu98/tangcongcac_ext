function execute(url) {
    var clean = String(url || "").trim();
    if (!/^https?:\/\//i.test(clean)) return Response.error("Link audio không hợp lệ");
    return Response.success([{ title: "Podcast", data: clean }]);
}
