var DEFAULT_DOMAIN = "https://www.xvideos.com";
var STREAM_FRESH_MS = 20 * 60 * 1000;

function resolveBaseUrl() {
    var raw = (typeof DOMAIN !== "undefined" && DOMAIN) ? String(DOMAIN).trim() : DEFAULT_DOMAIN;
    if (!/^https?:\/\//i.test(raw)) raw = "https://" + raw;
    while (raw.length > 1 && raw.charAt(raw.length - 1) === "/") {
        raw = raw.slice(0, -1);
    }
    return raw || DEFAULT_DOMAIN;
}

var BASE_URL = resolveBaseUrl();

function xvHeaders() {
    return {
        "User-Agent": UserAgent.chrome(),
        "Accept-Language": "vi-VN,vi;q=0.9,en-US;q=0.8,en;q=0.7",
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

function originOf(u) {
    var m = String(u || "").match(/^(https?:\/\/[^/]+)/i);
    return m ? m[1] : BASE_URL;
}

function parseVideoThumbs(doc) {
    var items = [];
    var seen = {};
    doc.select(".mozaique .thumb-block").forEach(function (el) {
        var href = String(el.select(".thumb a").first().attr("href") ||
            el.select(".title a").first().attr("href") || "").trim();
        if (!href || href.indexOf("/video") < 0 || seen[href]) return;
        seen[href] = true;

        var titleEl = el.select(".title a").first();
        if (!titleEl.text().trim()) titleEl = el.select(".thumb-under p a").first();
        var title = String(titleEl.attr("title") || titleEl.text() || "").trim();
        if (!title) return;

        var img = el.select(".thumb img").first();
        var cover = normalizeUrl(img.attr("data-src") || img.attr("src") || "");
        var dur = String(el.select(".duration").first().text() || "").trim();
        var hd = String(el.select(".video-hd-mark").first().text() || "").trim();
        var descParts = [];
        if (hd) descParts.push(hd);
        if (dur) descParts.push(dur);

        items.push({
            name: title,
            link: href,
            cover: cover,
            description: descParts.join(" · "),
            host: BASE_URL
        });
    });
    return items;
}

function extractNextUrl(doc) {
    var href = String(doc.select(".pagination a.next-page").first().attr("href") || "").trim();
    if (!href) {
        doc.select(".pagination a").forEach(function (a) {
            if (href) return;
            var cls = String(a.attr("class") || "");
            if (cls.indexOf("next") >= 0) {
                href = String(a.attr("href") || "").trim();
            }
        });
    }
    return href ? normalizeUrl(href) : null;
}

function extractStreams(rawHtml) {
    var hlsM = rawHtml.match(/setVideoHLS\('([^']+)'\)/);
    var highM = rawHtml.match(/setVideoUrlHigh\('([^']+)'\)/);
    var lowM = rawHtml.match(/setVideoUrlLow\('([^']+)'\)/);
    return {
        hls: hlsM ? hlsM[1] : "",
        high: highM ? highM[1] : "",
        low: lowM ? lowM[1] : ""
    };
}
