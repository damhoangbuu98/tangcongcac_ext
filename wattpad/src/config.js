var BASE_URL = "https://www.wattpad.com";
var API_V3 = BASE_URL + "/api/v3";
var API_V2 = BASE_URL + "/apiv2";

function wpHeaders() {
    return {
        "Accept": "application/json",
        "User-Agent": UserAgent.chrome()
    };
}

function extractStoryId(url) {
    var s = String(url || "").trim();
    var m = /\/story\/(\d+)/i.exec(s) || /^(\d+)$/.exec(s) || /wattpad\.com\/(\d+)/i.exec(s);
    return m ? m[1] : "";
}

function extractPartId(url) {
    var s = String(url || "").trim();
    var m = /wattpad\.com\/(\d+)/i.exec(s) || /^(\d+)$/.exec(s);
    return m ? m[1] : "";
}

function mapStories(stories) {
    var out = [];
    for (var i = 0; i < stories.length; i++) {
        var st = stories[i];
        if (!st || !st.id || !st.title) continue;
        var author = st.user ? (st.user.fullname || st.user.name || "") : "";
        var parts = [];
        if (st.numParts) parts.push(st.numParts + " chương");
        if (st.completed) parts.push("Hoàn thành");
        if (st.description) parts.push(String(st.description).replace(/\s+/g, " ").trim().substring(0, 120));
        out.push({
            name: String(st.title).trim(),
            link: BASE_URL + "/story/" + st.id,
            cover: st.cover || "",
            author: author,
            description: parts.join(" · "),
            host: BASE_URL
        });
    }
    return out;
}
