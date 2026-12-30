load('config.js');

function execute(url) {
    var target = cleanListUrl(url);
    var res = fetch(target, { headers: wtHeaders(), timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var doc = res.html();
    var name = doc.select("h1.subj, .info h1").first().text().trim() || doc.select("meta[property='og:title']").attr("content");
    if (!name) return Response.error("Không đọc được thông tin truyện ở " + target);

    var authorEl = doc.select(".info .author_area").first();
    authorEl.select("a, button").remove();
    var author = authorEl.text().replace(/\s+/g, " ").trim();
    var genreText = doc.select(".info .genre").first().text().trim();
    var cover = doc.select(".detail_header .thmb img").first().attr("src") || doc.select("meta[property='og:image']").attr("content") || "";
    var summary = doc.select("p.summary").first().text().trim();
    var grade = doc.select("#_starScoreAverage").first().text().trim();
    var dayInfo = doc.select(".day_info").first().text().trim();

    var info = [];
    if (genreText) info.push("Thể loại: " + genreText);
    if (grade) info.push("Điểm: " + grade);
    if (dayInfo) info.push("Lịch đăng: " + dayInfo);

    return Response.success({
        name: name,
        author: author,
        cover: cover,
        description: summary,
        detail: info.join("<br>"),
        ongoing: dayInfo.toUpperCase().indexOf("COMPLETED") < 0,
        host: BASE_URL,
        genres: genreText ? [{ title: genreText, input: "/en/genres/" + genreText.toLowerCase().replace(/\s+/g, "_") + "?sortOrder=MANA", script: "gen.js" }] : []
    });
}
