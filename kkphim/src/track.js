function execute(data) {
    var link = String(data || "").trim();
    if (!/^https?:\/\//i.test(link)) return Response.error("Link phát không hợp lệ");
    if (/\.m3u8(\?|$)|\.mp4(\?|$)/i.test(link)) {
        return Response.success({
            type: "native",
            data: link,
            headers: { "User-Agent": UserAgent.chrome() }
        });
    }
    return Response.success({
        type: "auto",
        data: link
    });
}
