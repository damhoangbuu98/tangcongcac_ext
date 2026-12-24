// Shared helpers; every other script pulls this file in on its first line.
let BASE_URL = "https://xnhauvn.com";
try {
    if (typeof DOMAIN === "string" && DOMAIN.indexOf("http") === 0) {
        BASE_URL = DOMAIN.replace(/\/+$/, "");
    }
} catch (error) {
}

// Stream links (`get_file/...?v-acctoken=...`) carry an expiry; reuse the one chap.js found only while fresh.
let STREAM_FRESH_MS = 20 * 60 * 1000;

function normalizeUrl(url) {
    url = String(url || "").trim();
    if (url.indexOf("//") === 0) url = "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    return url.replace(/^https?:\/\/[^\/?#]+/i, BASE_URL);
}

function toPath(url) {
    return String(url || "").trim().replace(/^https?:\/\/[^\/?#]+/i, "").replace(/^\/\/[^\/?#]+/i, "");
}

function originOf(url) {
    let match = /^(https?:\/\/[^\/?#]+)/i.exec(String(url || ""));
    return match ? match[1] : BASE_URL;
}

function absoluteUrl(href) {
    href = String(href || "").trim();
    if (!href) return "";
    if (href.indexOf("//") === 0) return "https:" + href;
    if (href.charAt(0) === "/") return BASE_URL + href;
    return href;
}

function cleanText(value) {
    return String(value || "").replace(/\s+/g, " ").trim();
}

function fetchPage(url) {
    return fetch(url, {
        headers: {
            "User-Agent": UserAgent.chrome(),
            "Accept-Language": "vi-VN,vi;q=0.9,en;q=0.8"
        },
        timeout: 30000
    });
}

// Pages ship a lot of inline scripts/styles (anti-bot, player, ads); dropping them first trims the DOM parse.
function parsePage(text) {
    return Html.parse(String(text || "")
        .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
        .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "")
        .replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, ""));
}

function pickCover(img) {
    let first = img.first();
    let names = ["data-original", "data-webp", "data-src", "data-lazy-src", "src"];
    for (let i = 0; i < names.length; i++) {
        let value = first.attr(names[i]);
        if (value && value.indexOf("data:") !== 0) return absoluteUrl(value);
    }
    return "";
}

// Card markup shared by home, category, search and "video liên quan":
//   <div class="item"><a href="/video/.../"><div class="img"><img data-original=...>
//   <span class="xnvn-dur">1:31</span></div><strong class="title">...</strong>
//   <div class="wrap">...<span class="xnvn-nm">author</span>...<div class="views">93</div></div></a></div>
function mapVideoItem(el) {
    let link = el.select("a").first();
    let href = link.attr("href") || "";
    if (!href || href.indexOf("/video/") < 0) return null;
    let name = cleanText(el.select("strong.title").text()) || cleanText(link.attr("title"));
    if (!name) return null;
    let duration = cleanText(el.select(".xnvn-dur").text());
    let views = cleanText(el.select(".views").text());
    let added = cleanText(el.select(".added em").text());
    let author = cleanText(el.select(".xnvn-nm").text());
    let info = [];
    if (author) info.push(author);
    if (duration) info.push(duration);
    if (views) info.push(views + " lượt xem");
    if (added) info.push(added);
    let isPrivate = el.select(".ico-private").size() > 0 || /(?:^|\s)private(?:\s|$)/.test(String(el.attr("class") || ""));
    return {
        name: name,
        link: absoluteUrl(href),
        cover: pickCover(el.select("img")),
        description: info.join(" · "),
        tag: isPrivate ? "Riêng tư" : ""
    };
}

function parseVideoList(doc, selector) {
    let items = [];
    let seen = {};
    doc.select(selector || ".list-videos .item").forEach(function (el) {
        let item = mapVideoItem(el);
        if (!item || seen[item.link]) return;
        seen[item.link] = true;
        items.push(item);
    });
    return items;
}

// KVS pagination: `.pagination li.next a` only exists while there is a page after the current one.
function hasNextPage(doc) {
    if (doc.select(".pagination li.next a").size() > 0) return true;
    if (doc.select(".pagination a.nextpostslink").size() > 0) return true;
    return false;
}

// Pull the direct mp4 link (`get_file/...?v-acctoken=...`) out of the player config in the raw page text.
// `parsePage` strips scripts, so this must run on the raw HTML. Private / login-only videos ship no video_url.
function extractVideoUrl(text) {
    let source = String(text || "");
    let match = /video_url\s*:\s*['"]([^'"]+)['"]/i.exec(source);
    if (match) {
        let url = match[1].replace(/\\\//g, "/").replace(/\\u0026/gi, "&").trim();
        if (url.indexOf("//") === 0) url = "https:" + url;
        return url;
    }
    // Fallback: the bare get_file link with its access token.
    match = /(https?:\/\/[^'"\s<>]+?\/get_file\/[^'"\s<>]+?\.mp4\/?\?[^'"\s<>]*v-acctoken=[^'"\s<>]+)/i.exec(source);
    return match ? match[1].replace(/\\\//g, "/") : "";
}
