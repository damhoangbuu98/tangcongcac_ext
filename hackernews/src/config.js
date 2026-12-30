var BASE_URL = "https://news.ycombinator.com";
var ALGOLIA_BASE = "https://hn.algolia.com/api/v1";

function mapHits(hits) {
    var out = [];
    for (var i = 0; i < hits.length; i++) {
        var h = hits[i];
        var id = h.objectID || h.story_id;
        var title = h.title || h.story_title || "";
        if (!id || !title) continue;
        var domain = "";
        if (h.url) {
            var m = /^https?:\/\/([^/]+)/i.exec(h.url);
            if (m) domain = m[1].replace(/^www\./, "");
        }
        var desc = [];
        if (domain) desc.push(domain);
        if (typeof h.points === "number") desc.push(h.points + " điểm");
        out.push({
            name: title,
            link: BASE_URL + "/item?id=" + id,
            author: h.author || "",
            description: desc.join(" · "),
            time: h.created_at_i ? String(h.created_at_i) : "",
            replies: typeof h.num_comments === "number" ? String(h.num_comments) : "",
            type: "forum",
            host: BASE_URL
        });
    }
    return out;
}

function extractItemId(url) {
    var m = /[?&]id=(\d+)/.exec(String(url || "")) || /^(\d+)$/.exec(String(url || "").trim());
    return m ? m[1] : "";
}
