load('config.js');

function addChip(list, seen, el, pattern) {
    let title = cleanText(el.text());
    let path = toPath(el.attr("href"));
    if (!title || !pattern.test(path) || seen[path]) return;
    seen[path] = true;
    list.push({ title: title, input: path, script: "search.js" });
}

function execute(url) {
    url = normalizeUrl(url);
    let response = fetchPage(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = parsePage(response.text());

    let name = cleanText(doc.select(".headline h1").text())
        || cleanText(doc.select("meta[property='og:title']").first().attr("content"));
    if (!name) return Response.error("Không đọc được thông tin video (có thể video đã bị gỡ)");
    let cover = normalizeUrl(doc.select("meta[property='og:image']").first().attr("content") || "");

    let author = cleanText(doc.select(".block-user .username .name").first().text());
    if (!author) author = cleanText(doc.select(".xnvn-nm").first().text());

    let genres = [];
    let seen = {};
    doc.select(".info-content a").forEach(function (el) {
        addChip(genres, seen, el, /^\/the-loai\/[^\/]+\/?$/);
    });

    // "Thời lượng: ...", "Lượt xem: ...", "Đã đăng: ..." in the details box.
    let info = [];
    doc.select(".block-details .info .item span").forEach(function (el) {
        let value = cleanText(el.text());
        if (value && value.indexOf("Được đăng bởi") < 0) info.push(value);
    });

    // "Mô tả: ..." has its own item; fall back to the page meta description.
    let descItem = cleanText(doc.select(".block-details .xnyt-descitem").first().text()).replace(/^Mô tả\s*:\s*/i, "");
    let description = descItem
        || cleanText(doc.select("meta[name='description']").first().attr("content"))
        || name;

    let related = parseVideoList(doc, "#list_videos_related_videos_items .item");
    let relatedItems = [];
    for (let i = 0; i < related.length && i < 24; i++) {
        let item = related[i];
        relatedItems.push({ n: item.name, l: item.link, c: item.cover, d: item.description });
    }

    let result = {
        name: name,
        author: author,
        cover: cover,
        description: description,
        detail: info.join("<br>"),
        url: url,
        type: "video",
        format: "series",
        ongoing: false,
        nsfw: true,
        locale: "vi",
        genres: genres
    };
    if (relatedItems.length > 0) {
        result.suggests = [{ title: "Video liên quan", input: JSON.stringify(relatedItems), script: "similar.js" }];
    }
    return Response.success(result);
}
