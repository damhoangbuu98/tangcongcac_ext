// Shared helpers; every other script pulls this file in on its first line.
let BASE_URL = "https://tutienhoi.com";
try {
    if (typeof DOMAIN === "string" && DOMAIN.indexOf("http") === 0) {
        BASE_URL = DOMAIN.replace(/\/+$/, "");
    }
} catch (error) {
}

function absoluteUrl(href) {
    href = String(href || "").trim();
    if (!href) return "";
    if (href.indexOf("//") === 0) return "https:" + href;
    if (href.charAt(0) === "/") return BASE_URL + href;
    return href;
}

function toPath(url) {
    return String(url || "").replace(/^https?:\/\/[^\/?#]+/i, "");
}

// Detail, watch and episode links of a film share one slug ("ten-phim-1791").
function filmSlug(url) {
    let match = /\/(?:chi-tiet-phim|xem-phim)\/([^\/?#]+)/.exec(String(url || ""));
    return match ? match[1] : "";
}

function detailUrl(slug) {
    return BASE_URL + "/chi-tiet-phim/" + slug + "/";
}

function watchUrl(slug) {
    return BASE_URL + "/xem-phim/" + slug + "/";
}

function fetchPage(url) {
    return fetch(url, { headers: { "Accept-Language": "vi-VN,vi;q=0.9" }, timeout: 30000 });
}

// Pages are 200-700 KB, mostly inline scripts and icons; parsing without them is much lighter.
function parsePage(text) {
    return Html.parse(String(text || "")
        .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
        .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "")
        .replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, ""));
}

// The server streams most cards out of order, away from their caption, so everything is read from the
// poster link itself (img alt) and from the `data-tp-peek` JSON of its frame.
function parseCards(doc) {
    let items = [];
    let seen = {};
    doc.select("a.movie-poster").forEach(function (el) {
        let slug = filmSlug(el.attr("href"));
        let img = el.select("img");
        let name = String(img.attr("alt") || String(el.attr("aria-label") || "").replace(/^Xem\s+/, "")).trim();
        if (!slug || !name || seen[slug]) return;
        seen[slug] = true;
        let info = [];
        try {
            let peek = JSON.parse(el.parent().attr("data-tp-peek") || "{}");
            (peek.tags || []).forEach(function (tag) {
                if (tag.kind === "time" && tag.label) info.push(tag.label);
            });
            if (peek.genres && peek.genres.length > 0) info.push(peek.genres.join(", "));
        } catch (error) {
        }
        items.push({
            name: name,
            link: detailUrl(slug),
            cover: absoluteUrl(img.attr("src")),
            description: info.join(" · ")
        });
    });
    return items;
}

// Next.js puts the page data in `self.__next_f.push([1,"…"])` chunks; joined, they hold plain JSON objects.
function pageData(text) {
    let regex = /self\.__next_f\.push\((\[1,"(?:[^"\\]|\\.)*"\])\)/g;
    let parts = [];
    let match;
    while ((match = regex.exec(text)) !== null) {
        try {
            parts.push(JSON.parse(match[1])[1]);
        } catch (error) {
        }
    }
    return parts.join("");
}

// JSON value (object or array) that follows `marker` in the page data; null when absent.
function readJson(data, marker) {
    let at = data.indexOf(marker);
    if (at < 0) return null;
    let start = at + marker.length - 1;
    let depth = 0;
    let quoted = false;
    for (let i = start; i < data.length; i++) {
        let c = data.charAt(i);
        if (quoted) {
            if (c === "\\") i++;
            else if (c === "\"") quoted = false;
        } else if (c === "\"") {
            quoted = true;
        } else if (c === "{" || c === "[") {
            depth++;
        } else if (c === "}" || c === "]") {
            depth--;
            if (depth === 0) {
                try {
                    return JSON.parse(data.substring(start, i + 1));
                } catch (error) {
                    return null;
                }
            }
        }
    }
    return null;
}

// Values starting with "$" are references to other chunks, not text.
function plainText(value) {
    value = typeof value === "string" ? value : "";
    return value.charAt(0) === "$" ? "" : value.trim();
}

function readMovie(data) {
    let movie = readJson(data, "\"movie\":{");
    return movie && plainText(movie.title) ? movie : null;
}

function seriesParts(movie) {
    let series = movie.series_parts;
    let parts = series && series.items ? series.items.slice() : [];
    parts = parts.filter(function (part) {
        return part && filmSlug(part.watch_url || part.detail_url);
    });
    parts.sort(function (a, b) { return (a.part_number || 0) - (b.part_number || 0); });
    return parts;
}
