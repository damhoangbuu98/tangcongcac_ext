function execute(data) {
    var audioUrl = String(data || "").trim();
    if (!/^https?:\/\//i.test(audioUrl)) return Response.error("Thiếu link audio podcast");
    var result = {
        type: "native",
        data: audioUrl,
        headers: { "User-Agent": UserAgent.chrome() }
    };
    if (!/\.(mp3|m4a|aac|ogg|wav)(\?|$)/i.test(audioUrl)) {
        result.mimeType = "audio/mpeg";
    }
    return Response.success(result);
}
