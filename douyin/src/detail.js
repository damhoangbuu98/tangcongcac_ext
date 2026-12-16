load('config.js');

function execute(url) {
    let id = awemeId(url);
    let loaded = loadAweme(id);
    if (loaded.error) return Response.error(loaded.error);
    let item = loaded.item;
    let video = item.video || {};
    let stats = item.statistics || {};
    let author = (item.author && item.author.nickname) || "";

    let info = [];
    let duration = formatDuration(video.duration);
    if (duration) info.push("Thời lượng: " + duration);
    if (stats.digg_count) info.push("Lượt thích: " + formatCount(stats.digg_count));
    if (stats.comment_count) info.push("Bình luận: " + formatCount(stats.comment_count));
    if (stats.collect_count) info.push("Lưu: " + formatCount(stats.collect_count));
    if (stats.share_count) info.push("Chia sẻ: " + formatCount(stats.share_count));
    let date = formatDate(item.create_time);
    if (date) info.push("Đăng: " + date);
    if (author) info.push("Người đăng: " + author);
    if (item.music && item.music.title) info.push("Nhạc: " + item.music.title);
    if (!playUrl(item)) info.push("Bài ảnh (图文): không có video để phát");

    let caption = String(item.desc || "").trim();
    return Response.success({
        name: cleanTitle(caption) || ("Video " + id),
        author: author,
        cover: pickImage(video.cover) || pickImage(video.origin_cover),
        description: caption || cleanTitle(caption),
        detail: info.join("<br>"),
        url: videoLink(id),
        type: "video",
        format: "series",
        ongoing: false,
        nsfw: false,
        locale: "zh-CN"
    });
}
