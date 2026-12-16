load('config.js');

function execute(url) {
    let id = videoId(url);
    if (!id) return Response.error("Không đọc được mã video YouTube trong link");
    let loaded = loadOembed(id);
    if (loaded.error) return Response.error(loaded.error);
    let info = loaded.info;

    let lines = [];
    if (info.author_name) lines.push("Kênh: " + info.author_name);
    lines.push("Mã video: " + id);
    lines.push("Phát bằng trình phát nhúng của YouTube");

    return Response.success({
        name: info.title || ("Short " + id),
        author: info.author_name || "",
        cover: imageUrl(info.thumbnail_url) || ("https://i.ytimg.com/vi/" + id + "/hqdefault.jpg"),
        description: info.title || "",
        detail: lines.join("<br>"),
        url: shortsLink(id),
        type: "video",
        format: "series",
        ongoing: false,
        nsfw: false
    });
}
