// Douyin — shared helpers; every other script pulls this file in on its first line.
//
// The web API (www.douyin.com/aweme/...) signs every request (a_bogus, msToken, ttwid) and the site answers plain
// requests with a JavaScript check page, so this extension never calls that API itself:
// - lists come from the 精选 pages (www.douyin.com/jingxuan, /jingxuan/<category>) opened in the app's hidden browser,
//   read from the rendered cards (`[data-aweme-id]`), exactly as a visitor sees them;
// - one video's data and play link come from the public share page www.iesdouyin.com/share/video/<id>/, which renders
//   `window._ROUTER_DATA` for a phone browser without any signature.
let WEB_URL = "https://www.douyin.com";
let SHARE_URL = "https://www.iesdouyin.com/share/video/";

// Canonical link of a video: what lists return and what the library keeps.
function videoLink(id) {
    return WEB_URL + "/video/" + id;
}

// Aweme id from any link form: douyin.com/video/<id>, /note/<id>, ?modal_id=<id>, iesdouyin.com/share/video/<id>,
// a bare id, or a v.douyin.com short link (followed to its share page).
function awemeId(url) {
    let text = String(url || "").trim();
    let match = /\/(?:share\/)?(?:video|note|slides)\/(\d{8,})/.exec(text)
        || /[?&#](?:modal_id|aweme_id|item_id|vid)=(\d{8,})/.exec(text)
        || /^(\d{8,})$/.exec(text);
    if (match) return match[1];
    if (/^(https?:\/\/)?v\.douyin\.com\//i.test(text)) {
        if (text.indexOf("http") !== 0) text = "https://" + text;
        let response = fetchShare(text);
        if (response.ok) {
            let final = /\/(?:share\/)?(?:video|note|slides)\/(\d{8,})/.exec(response.url || "");
            if (final) return final[1];
            let inPage = /"aweme_id":"(\d{8,})"/.exec(response.text() || "");
            if (inPage) return inPage[1];
        }
    }
    return "";
}

// The share page renders its data only for a phone browser; a desktop user agent is sent to www.douyin.com instead.
function fetchShare(url) {
    return fetch(url, {
        headers: {
            "User-Agent": UserAgent.ios(),
            "Accept-Language": "zh-CN,zh;q=0.9"
        },
        timeout: 20000
    });
}

// `window._ROUTER_DATA = {...}</script>`: the first `</script>` after the marker closes the JSON.
function parseRouterData(text) {
    let match = /window\._ROUTER_DATA\s*=\s*/.exec(text);
    if (!match) return null;
    let start = match.index + match[0].length;
    let end = text.indexOf("</script>", start);
    if (end < 0) return null;
    try {
        return JSON.parse(text.substring(start, end).replace(/;\s*$/, ""));
    } catch (error) {
        return null;
    }
}

// One video from its share page: { item } when found, else { error } with the text shown to the user.
function loadAweme(id) {
    if (!id) return { error: "Không đọc được mã video Douyin trong link" };
    let response = fetchShare(SHARE_URL + id + "/");
    if (!response.ok) return { error: "Trang chia sẻ Douyin báo HTTP " + response.status };
    let data = parseRouterData(response.text());
    let loader = (data && data.loaderData) || {};
    for (let key in loader) {
        if (!loader.hasOwnProperty(key)) continue;
        let page = loader[key];
        let info = page && page.videoInfoRes;
        if (!info) continue;
        let items = info.item_list || [];
        if (items.length > 0 && items[0]) return { item: items[0] };
        return { error: "Video đã bị xoá, bị ẩn hoặc chỉ xem được trong ứng dụng Douyin" };
    }
    return { error: "Không đọc được dữ liệu trang chia sẻ Douyin (trang có thể đã đổi giao diện)" };
}

// Play link of a share-page item; "" for photo posts (图文) and anything else without a video stream.
function playUrl(item) {
    if (!item || (item.images && item.images.length > 0)) return "";
    let video = item.video || {};
    let list = (video.play_addr && video.play_addr.url_list) || [];
    for (let i = 0; i < list.length; i++) {
        if (/^https?:\/\//i.test(list[i] || "")) return String(list[i]).replace(/^http:/i, "https:");
    }
    return "";
}

// The share page lists webp covers first, then a jpeg; jpeg loads everywhere.
function pickImage(image) {
    let list = (image && image.url_list) || [];
    for (let i = 0; i < list.length; i++) {
        if (/\.jpe?g(\?|$)/i.test(list[i] || "")) return list[i];
    }
    return list.length > 0 ? list[0] : "";
}

// Title without the trailing hashtags; the full caption stays in the description.
function cleanTitle(desc) {
    let text = String(desc || "").replace(/\s+/g, " ").trim();
    let title = text.replace(/#[^\s#]+/g, " ").replace(/\s+/g, " ").trim();
    return title || text;
}

function formatDuration(ms) {
    let seconds = Math.round((parseInt(ms, 10) || 0) / 1000);
    if (seconds <= 0) return "";
    let h = Math.floor(seconds / 3600);
    let m = Math.floor((seconds % 3600) / 60);
    let s = seconds % 60;
    let mm = h > 0 && m < 10 ? "0" + m : String(m);
    let ss = s < 10 ? "0" + s : String(s);
    return (h > 0 ? h + ":" : "") + mm + ":" + ss;
}

function formatCount(value) {
    value = parseInt(value, 10);
    if (!value && value !== 0) return "";
    if (value >= 100000000) return (Math.round(value / 10000000) / 10) + " tỷ";
    if (value >= 1000000) return (Math.round(value / 100000) / 10) + "M";
    if (value >= 1000) return (Math.round(value / 100) / 10) + "K";
    return String(value);
}

function formatDate(seconds) {
    seconds = parseInt(seconds, 10);
    if (!seconds) return "";
    let date = new Date(seconds * 1000);
    let dd = date.getDate();
    let mm = date.getMonth() + 1;
    return (dd < 10 ? "0" + dd : dd) + "/" + (mm < 10 ? "0" + mm : mm) + "/" + date.getFullYear();
}

// List item of the short-video feed for a share-page item (search by link).
function itemFromAweme(item) {
    let video = item.video || {};
    let author = (item.author && item.author.nickname) || "";
    let info = [];
    let duration = formatDuration(video.duration);
    if (duration) info.push(duration);
    if (author) info.push("@" + author);
    return {
        name: cleanTitle(item.desc) || ("Video " + item.aweme_id),
        link: videoLink(item.aweme_id),
        cover: pickImage(video.cover) || pickImage(video.origin_cover),
        description: info.join(" · "),
        author: author,
        type: "short"
    };
}

// Headers for the play link: it answers 302 to the CDN, and without a user agent it points to a dead host.
function streamHeaders() {
    return {
        "User-Agent": UserAgent.ios(),
        "Referer": "https://www.iesdouyin.com/"
    };
}
