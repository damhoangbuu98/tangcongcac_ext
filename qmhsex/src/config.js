// Shared helpers; every other script pulls this file in on its first line.
let BASE_URL = "https://qmhsex.app";
try {
    if (typeof DOMAIN === "string" && DOMAIN.indexOf("http") === 0) {
        BASE_URL = DOMAIN.replace(/\/+$/, "");
    }
} catch (error) {
}

// Listing tabs (home, category, tag, author, search) and the detail page's related box share the same `.item` markup.
let LIST_SELECTOR = ".loop-content .item";
let RELATED_SELECTOR = ".related-posts .item";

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

// Pages are ~76 KB with inline scripts/styles; dropping them first trims the DOM parse.
function parsePage(text) {
    return Html.parse(String(text || "")
        .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
        .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "")
        .replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, ""));
}

function pickCover(img) {
    let first = img.first();
    let names = ["data-src", "data-original", "data-lazy-src", "src"];
    for (let i = 0; i < names.length; i++) {
        let value = first.attr(names[i]);
        if (value && value.indexOf("data:") !== 0) return absoluteUrl(value);
    }
    return "";
}

function mapVideoItem(el) {
    let titleLink = el.select("h2.entry-title a");
    let clipLink = el.select("a.clip-link");
    let href = titleLink.attr("href") || clipLink.attr("href") || "";
    if (!href) return null;
    let name = cleanText(titleLink.text()) || cleanText(titleLink.attr("title")) || cleanText(clipLink.attr("title"));
    if (!name) return null;
    let summary = cleanText(el.select("p.entry-summary").text());
    return {
        name: name,
        link: absoluteUrl(href),
        cover: pickCover(el.select("img")),
        description: summary && summary !== name ? summary : ""
    };
}

function parseVideoList(doc, selector) {
    let items = [];
    let seen = {};
    doc.select(selector || LIST_SELECTOR).forEach(function (el) {
        let item = mapVideoItem(el);
        if (!item || seen[item.link]) return;
        seen[item.link] = true;
        items.push(item);
    });
    return items;
}

// `a.nextpostslink` (wp-pagenavi) and `<link rel="next">` are on every listing page.
function nextPageUrl(doc) {
    let href = doc.select(".wp-pagenavi a.nextpostslink").first().attr("href")
        || doc.select("a.nextpostslink").first().attr("href")
        || doc.select("link[rel='next']").first().attr("href")
        || "";
    return absoluteUrl(href);
}
