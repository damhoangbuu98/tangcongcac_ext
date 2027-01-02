var BASE_URL = "https://www.eporner.com";
var API_BASE = BASE_URL + "/api/v2";
var STREAM_FRESH_MS = 20 * 60 * 1000;

function epHeaders() {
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

function originOf(u) {
    var m = String(u || "").match(/^(https?:\/\/[^/]+)/i);
    return m ? m[1] : BASE_URL;
}

function extractVideoId(url) {
    var s = String(url || "").trim();
    var m = s.match(/\/video-([a-zA-Z0-9]+)/) || s.match(/\/hd-porn\/([a-zA-Z0-9]+)/) || s.match(/\/embed\/([a-zA-Z0-9]+)/);
    return m ? m[1] : "";
}

function calcEpornerHash(hex32) {
    var h = String(hex32 || "").trim();
    if (h.length < 32) return "";
    var out = "";
    for (var i = 0; i < 32; i += 8) {
        out += parseInt(h.slice(i, i + 8), 16).toString(36);
    }
    return out;
}

function mapVideoList(videos) {
    var list = [];
    for (var i = 0; i < (videos || []).length; i++) {
        var v = videos[i];
        if (!v || !v.url) continue;
        var cover = (v.default_thumb && v.default_thumb.src) ? v.default_thumb.src : "";
        var descParts = [];
        if (v.length_min) descParts.push(v.length_min);
        if (v.views) descParts.push(v.views + " lượt xem");
        if (v.rate) descParts.push("★ " + v.rate);
        list.push({
            name: v.title || ("Video " + v.id),
            link: v.url,
            cover: cover,
            description: descParts.join(" · "),
            host: BASE_URL
        });
    }
    return list;
}

function fetchXhrSources(pageUrl) {
    var target = normalizeUrl(pageUrl);
    var res = fetch(target, { headers: epHeaders(), timeout: 15000 });
    if (!res.ok) return { error: "HTTP " + res.status };
    var raw = res.text();
    var vidM = raw.match(/vid\s*=\s*'([^']+)'/);
    var hashM = raw.match(/EP\.video\.player\.hash\s*=\s*'([^']+)'/);
    if (!vidM || !hashM) {
        return { error: "Không tìm thấy thông tin phát Eporner" };
    }
    var hash = calcEpornerHash(hashM[1]);
    if (!hash) return { error: "Không tạo được hash phát video" };

    var xhrUrl = BASE_URL + "/xhr/video/" + encodeURIComponent(vidM[1]) +
        "?hash=" + encodeURIComponent(hash) +
        "&domain=www.eporner.com&fallback=false&embed=true&supportedFormats=hls,dash,mp4";
    var xhrRes = fetch(xhrUrl, { headers: epHeaders(), timeout: 15000 });
    if (!xhrRes.ok) return { error: "XHR HTTP " + xhrRes.status };
    var json;
    try {
        json = xhrRes.json();
    } catch (e) {
        return { error: "Lỗi giải mã JSON luồng phát: " + e.message };
    }
    if (!json || !json.sources) return { error: "Video không có nguồn phát" };

    var servers = [];
    var mp4 = json.sources.mp4 || {};
    var keys = Object.keys(mp4);
    keys.sort(function (a, b) {
        var na = parseInt(a, 10) || 0;
        var nb = parseInt(b, 10) || 0;
        return nb - na;
    });
    for (var i = 0; i < keys.length; i++) {
        var label = keys[i];
        var item = mp4[label];
        if (item && item.src) {
            servers.push({
                label: label,
                src: item.src,
                mimeType: item.type || "video/mp4"
            });
        }
    }
    if (json.sources.hls) {
        var hlsKeys = Object.keys(json.sources.hls);
        for (var j = 0; j < hlsKeys.length; j++) {
            var hk = hlsKeys[j];
            var hitem = json.sources.hls[hk];
            if (hitem && hitem.src) {
                servers.push({
                    label: "HLS " + hk,
                    src: hitem.src,
                    mimeType: ""
                });
            }
        }
    }
    return { servers: servers };
}
