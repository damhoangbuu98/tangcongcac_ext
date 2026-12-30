var BASE_URL = "https://phimapi.com";
var IMG_CDN = "https://phimimg.com/";

function resolveImg(path) {
    var s = String(path || "").trim();
    if (!s) return "";
    if (/^https?:\/\//i.test(s)) return s;
    return IMG_CDN + s.replace(/^\/+/, "");
}

function extractSlug(url) {
    var s = String(url || "").trim();
    var m = /\/phim\/([^/?#]+)/i.exec(s);
    return m ? m[1] : s.replace(/^\/+|\/+$/g, "");
}

function mapItems(items, cdnDomain) {
    var cdn = cdnDomain ? (cdnDomain.replace(/\/+$/, "") + "/") : IMG_CDN;
    var out = [];
    for (var i = 0; i < items.length; i++) {
        var m = items[i];
        if (!m || !m.slug || !m.name) continue;
        var poster = m.poster_url || m.thumb_url || "";
        if (poster && !/^https?:\/\//i.test(poster)) poster = cdn + poster.replace(/^\/+/, "");
        var desc = [];
        if (m.episode_current) desc.push(m.episode_current);
        if (m.quality) desc.push(m.quality);
        if (m.lang) desc.push(m.lang);
        if (m.year) desc.push(String(m.year));
        out.push({
            name: m.name,
            link: BASE_URL + "/phim/" + m.slug,
            cover: poster,
            description: desc.join(" · "),
            host: BASE_URL
        });
    }
    return out;
}
