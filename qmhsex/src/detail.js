load('config.js');

function addChip(list, seen, el) {
    let title = cleanText(el.text());
    let path = toPath(el.attr("href"));
    if (!title || !path || path === "/" || seen[path]) return;
    seen[path] = true;
    list.push({ title: title, input: path, script: "search.js" });
}

function execute(url) {
    url = normalizeUrl(url);
    let response = fetchPage(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = parsePage(response.text());

    let name = cleanText(doc.select("h1.entry-title").text()) || cleanText(doc.select("meta[property='og:title']").first().attr("content"));
    if (!name) return Response.error("Không đọc được thông tin video (có thể video đã bị gỡ)");
    let cover = absoluteUrl(doc.select("meta[property='og:image']").first().attr("content") || "");
    if (cover) cover = normalizeUrl(cover);
    // Related posts below repeat `.author.vcard` / `time.entry-date`, so take the first match only.
    let author = cleanText(doc.select(".author.vcard a").first().text());
    let published = String(doc.select("time.entry-date").first().attr("datetime") || "").trim();

    let genres = [];
    let tags = [];
    let seen = {};
    doc.select("#extras a").forEach(function (el) {
        let rel = String(el.attr("rel") || "");
        if (rel === "category tag") addChip(genres, seen, el);
        else if (rel === "tag") addChip(tags, seen, el);
    });

    let related = [];
    let relatedList = parseVideoList(doc, RELATED_SELECTOR);
    for (let i = 0; i < relatedList.length && i < 24; i++) {
        let item = relatedList[i];
        related.push({ n: item.name, l: item.link, c: item.cover, d: item.description });
    }

    let info = [];
    if (published) info.push("Ngày đăng: " + published.replace("T", " ").replace(/\+00:00$/, ""));
    if (author) info.push("Người đăng: " + author);

    let result = {
        name: name,
        author: author,
        cover: cover,
        description: name,
        detail: info.join("<br>"),
        url: url,
        type: "video",
        format: "series",
        ongoing: false,
        nsfw: true,
        locale: "vi",
        genres: genres,
        tags: tags
    };
    if (related.length > 0) {
        result.suggests = [{ title: "Video liên quan", input: JSON.stringify(related), script: "similar.js" }];
    }
    return Response.success(result);
}
