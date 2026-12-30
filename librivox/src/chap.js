function execute(url) {
    var link = String(url || "").trim();
    if (!/^https?:\/\//i.test(link)) return Response.error("Link audio không hợp lệ");
    return Response.success([{ title: "LibriVox MP3", data: link }]);
}
