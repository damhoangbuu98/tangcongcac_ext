var DEFAULT_DOMAIN = "https://doctruyensex.pro";

function resolveBaseUrl() {
    var raw = (typeof DOMAIN !== "undefined" && DOMAIN) ? String(DOMAIN).trim() : DEFAULT_DOMAIN;
    if (!/^https?:\/\//i.test(raw)) raw = "https://" + raw;
    while (raw.length > 1 && raw.charAt(raw.length - 1) === "/") {
        raw = raw.slice(0, -1);
    }
    return raw || DEFAULT_DOMAIN;
}

var BASE_URL = resolveBaseUrl();

function dtHeaders() {
    return {
        "User-Agent": UserAgent.chrome(),
        "Referer": BASE_URL + "/"
    };
}

function normalizeUrl(u) {
    var s = String(u || "").trim();
    if (!s || s === "#") return "";
    if (s.indexOf("//") === 0) return "https:" + s;
    if (s.indexOf("http") === 0) return s;
    if (s.charAt(0) !== "/") s = "/" + s;
    return BASE_URL + s;
}

function storyCanonicalPath(url) {
    var s = String(url || "").trim();
    var m = s.match(/(\/truyen\/[^/?#]+)/);
    return m ? m[1] : "";
}

function parseStoryRows(doc) {
    var list = [];
    var seen = {};
    doc.select(".story-row").forEach(function (row) {
        var titleA = row.select(".story-row-title a").first();
        var href = String(titleA.attr("href") || "").trim();
        var canon = storyCanonicalPath(href);
        if (!canon || seen[canon]) return;
        seen[canon] = true;

        var name = String(titleA.text() || "").trim();
        if (!name) return;

        var author = String(row.select(".story-row-meta span").first().text() || "").trim();
        var metaParts = [];
        row.select(".story-row-meta span").forEach(function (sp) {
            var t = String(sp.text() || "").trim();
            if (t) metaParts.push(t);
        });
        var desc = String(row.select(".story-row-desc").text() || "").trim();
        var fullDesc = metaParts.join(" · ");
        if (desc) fullDesc = fullDesc ? (fullDesc + " — " + desc) : desc;

        list.push({
            name: name,
            link: canon,
            author: author,
            description: fullDesc,
            host: BASE_URL
        });
    });
    return list;
}

function extractNextPage(doc) {
    var nextHref = "";
    doc.select(".pagination a").forEach(function (a) {
        var t = String(a.text() || "").trim();
        var h = String(a.attr("href") || "").trim();
        if (t === "›" && h && h !== "#") {
            nextHref = normalizeUrl(h);
        }
    });
    return nextHref || null;
}
