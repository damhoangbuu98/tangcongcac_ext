function execute(data) {
    var link = String(data || "").trim();
    if (!/^https?:\/\//i.test(link)) return Response.error("Thiếu link MP3");
    return Response.success({
        type: "native",
        data: link,
        mimeType: "audio/mpeg",
        headers: { "User-Agent": UserAgent.chrome() }
    });
}
