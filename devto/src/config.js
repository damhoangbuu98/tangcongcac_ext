var BASE_URL = "https://dev.to";
var API_BASE = BASE_URL + "/api";

function devHeaders() {
    return {
        "Accept": "application/json",
        "User-Agent": "TangCongCac/1.0"
    };
}

function mapArticles(list) {
    var out = [];
    for (var i = 0; i < list.length; i++) {
        var a = list[i];
        if (!a || !a.title || !a.url) continue;
        var desc = [];
        if (a.reading_time_minutes) desc.push(a.reading_time_minutes + " phút đọc");
        if (a.positive_reactions_count) desc.push(a.positive_reactions_count + " ♥");
        if (a.description) desc.push(String(a.description).trim());
        out.push({
            name: a.title,
            link: a.url,
            cover: a.cover_image || a.social_image || "",
            author: a.user ? (a.user.name || a.user.username || "") : "",
            description: desc.join(" · "),
            time: a.published_timestamp || a.published_at || "",
            replies: a.comments_count ? String(a.comments_count) : "",
            type: "news",
            host: BASE_URL
        });
    }
    return out;
}
