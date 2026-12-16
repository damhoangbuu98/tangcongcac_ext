load('config.js');

// A short (/shorts/<slug>) keeps its info in `layoutPage.momentProps`, its streams in `xplayerSettings`.
function execute(url) {
    url = normalizeUrl(url);
    if (!isShortLink(url)) return Response.error("Tiện ích này chỉ xem Shorts, không mở được link video thường.");
    let response = fetchPage(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let state = parseInitials(response.text());
    let moment = momentPropsOf(state);
    if (!moment || !moment.title) return Response.error("Không đọc được thông tin video ngắn");

    let title = decodeEntities(moment.title);
    let author = momentAuthor(moment);

    let info = [];
    let duration = formatDuration(moment.duration);
    if (duration) info.push("Thời lượng: " + duration);
    let views = formatViews(moment.views);
    if (views) info.push("Lượt xem: " + views.replace(" lượt xem", ""));
    if (moment.rating && moment.rating.value) info.push("Đánh giá: " + moment.rating.value + "%");
    let date = formatDate(moment.created);
    if (date) info.push("Đăng: " + date);
    if (author) info.push("Người đăng: " + author);

    // Only category/tag chips: every one of them points at another "/shorts" tab.
    let genres = [];
    let tags = [];
    let seen = {};
    let tagList = moment.tags || [];
    for (let i = 0; i < tagList.length; i++) {
        let tag = tagList[i] || {};
        if (!tag.name) continue;
        let path = toPath(tag.url);
        if (!path || seen[path] || !isShortLink(path)) continue;
        seen[path] = true;
        let chip = { title: decodeEntities(tag.name), input: path, script: "shorts.js" };
        genres.push(chip);
        if (tag.isTag) tags.push(chip);
    }

    let related = [];
    let relatedProps = state && state.layoutPage && state.layoutPage.relatedVideosProps;
    let relatedTab = relatedProps && relatedProps.videoTabInitialData;
    let relatedList = mapThumbList((relatedTab && relatedTab.videoListProps && relatedTab.videoListProps.videoThumbProps) || []);
    for (let j = 0; j < relatedList.length && j < 24; j++) {
        let item = relatedList[j];
        related.push({ n: item.name, l: item.link, c: item.cover, d: item.description, t: item.tag, y: item.type || "" });
    }

    let result = {
        name: title,
        author: author,
        cover: moment.posterUrl || moment.thumbUrl || "",
        description: title,
        detail: info.join("<br>"),
        url: url,
        type: "video",
        format: "series",
        ongoing: false,
        nsfw: true,
        locale: "en",
        genres: genres,
        tags: tags
    };
    if (related.length > 0) {
        result.suggests = [{ title: "Video ngắn liên quan", input: JSON.stringify(related), script: "similar.js" }];
    }
    return Response.success(result);
}
