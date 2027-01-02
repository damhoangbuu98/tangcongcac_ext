var BASE_URL = "https://nhentai.net";
var API_BASE = "https://nhentai.net/api/v2";
var DEFAULT_IMG_SERVERS = [
    "https://i1.nhentai.net",
    "https://i2.nhentai.net",
    "https://i3.nhentai.net",
    "https://i4.nhentai.net"
];
var DEFAULT_THUMB_SERVER = "https://t1.nhentai.net";

function apiHeaders() {
    return {
        "User-Agent": UserAgent.chrome(),
        "Accept": "application/json",
        "Referer": BASE_URL + "/"
    };
}

function apiGet(url) {
    return fetch(url, { headers: apiHeaders(), timeout: 15000 });
}

function getCdnConfig() {
    try {
        var cached = cacheStorage.getItem("nh_cdn");
        if (cached) {
            var parsed = JSON.parse(cached);
            if (parsed && parsed.image_servers && parsed.image_servers.length > 0) return parsed;
        }
    } catch (e) {}
    var res = apiGet(API_BASE + "/cdn");
    if (res.ok) {
        try {
            var data = res.json();
            if (data && data.image_servers && data.image_servers.length > 0) {
                try { cacheStorage.setItem("nh_cdn", JSON.stringify(data)); } catch (e2) {}
                return data;
            }
        } catch (e3) {}
    }
    return { image_servers: DEFAULT_IMG_SERVERS, thumb_servers: [DEFAULT_THUMB_SERVER] };
}

function extractGalleryId(url) {
    var s = String(url || "").trim();
    var m = s.match(/\/g\/(\d+)/) || s.match(/^(\d+)$/);
    return m ? m[1] : "";
}

function langQueryPrefix() {
    var v = typeof LANG !== "undefined" ? String(LANG) : "";
    if (v.indexOf("English") >= 0) return "language:english ";
    if (v.indexOf("Japanese") >= 0) return "language:japanese ";
    if (v.indexOf("Chinese") >= 0) return "language:chinese ";
    return "";
}

function mapGalleryList(items) {
    var cdn = getCdnConfig();
    var thumbHost = (cdn.thumb_servers && cdn.thumb_servers[0]) ? cdn.thumb_servers[0] : DEFAULT_THUMB_SERVER;
    var out = [];
    for (var i = 0; i < (items || []).length; i++) {
        var g = items[i];
        if (!g || !g.id) continue;
        var title = g.english_title || g.japanese_title || ("Gallery #" + g.id);
        var thumb = g.thumbnail ? (thumbHost + "/" + String(g.thumbnail).replace(/^\/+/, "")) : "";
        out.push({
            name: title,
            link: "/g/" + g.id + "/",
            cover: thumb,
            description: (g.num_pages || 0) + " trang · ❤️ " + (g.num_favorites || 0),
            host: BASE_URL
        });
    }
    return out;
}
