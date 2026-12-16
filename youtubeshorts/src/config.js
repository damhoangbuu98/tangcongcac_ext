// YouTube Shorts — shared helpers; every other script pulls this file in on its first line.
//
// Lists come from public pages any visitor sees without signing in: a hashtag's Shorts tab
// (www.youtube.com/hashtag/<tag>/shorts), a channel's Shorts tab (/@handle/shorts) and search filtered to Shorts
// (results?search_query=…&sp=EgIQCQ%3D%3D). Each page carries `ytInitialData`. The next page is the page's own
// continuation request (POST /youtubei/v1/browse or /youtubei/v1/search with the token the page gives), sent with the
// client version and visitor id the page announced. Nothing is signed or computed here.
//
// Playback uses YouTube's embedded player (www.youtube.com/embed/<id>) in a `webview` track. The stream links inside
// the watch page answer 403 until YouTube's own player script rewrites them, and that script is never copied or run
// here. The embedded player asks the embedding app to identify itself with the Referer header
// (YouTube API Services, Required Minimum Functionality): "https://" + the app's bundle id, lowercase. Without it the
// player shows error 153; with a youtube.com Referer it shows error 152-4.
let WEB_URL = "https://www.youtube.com";
let APP_REFERER = "https://com.raikiri1498.freebook";
// Search filter "Type: Shorts".
let SHORTS_FILTER = "EgIQCQ%3D%3D";

// Pages are fetched as desktop Chrome: a phone user agent is redirected to m.youtube.com, whose page keeps its data
// in a differently escaped script.
function pageHeaders() {
    return {
        "User-Agent": UserAgent.chrome(),
        "Accept-Language": "vi-VN,vi;q=0.9,en;q=0.8"
    };
}

function shortsLink(id) {
    return WEB_URL + "/shorts/" + id;
}

// The embedded player loops the short (`playlist` = itself) and plays inline.
function embedUrl(id) {
    return WEB_URL + "/embed/" + id + "?playsinline=1&autoplay=1&loop=1&playlist=" + id + "&rel=0";
}

// Video id from youtube.com/shorts/<id>, watch?v=<id>, youtu.be/<id>, /embed/<id>, /live/<id>, or a bare 11-char id.
function videoId(text) {
    let value = String(text || "").trim();
    let match = /(?:youtube(?:-nocookie)?\.com\/(?:shorts|embed|live|v)\/|youtu\.be\/)([A-Za-z0-9_-]{11})(?![A-Za-z0-9_-])/.exec(value)
        || /youtube\.com\/(?:watch|attribution_link)[^#]*?[?&]v=([A-Za-z0-9_-]{11})(?![A-Za-z0-9_-])/.exec(value)
        || /^([A-Za-z0-9_-]{11})$/.exec(value);
    return match ? match[1] : "";
}

function isLink(text) {
    return /^(https?:\/\/)?([a-z0-9-]+\.)*(youtube(-nocookie)?\.com|youtu\.be)\//i.test(String(text || "").trim());
}

// "Sign in to confirm you're not a bot" and the consent wall: stop and show the URL, never work around them.
function blockedReason(text, url) {
    let body = String(text || "");
    if (/confirm you(?:'|’|&#39;)re not a bot|xác nhận bạn không phải là bot/i.test(body)) {
        return "YouTube yêu cầu đăng nhập để xác nhận không phải bot (" + url + "). Tiện ích dừng ở đây, không vượt qua bước này.";
    }
    if (/consent\.youtube\.com/.test(String(url || ""))) {
        return "YouTube chuyển sang trang đồng ý cookie (" + url + "). Mở trang YouTube trong app một lần rồi thử lại.";
    }
    return "";
}

// `var ytInitialData = {...};</script>`
function parseInitialData(text) {
    let markers = ["var ytInitialData = ", "window[\"ytInitialData\"] = ", "ytInitialData = "];
    for (let i = 0; i < markers.length; i++) {
        let at = text.indexOf(markers[i]);
        if (at < 0) continue;
        let start = at + markers[i].length;
        let end = text.indexOf(";</script>", start);
        if (end < 0) continue;
        try {
            return JSON.parse(text.substring(start, end));
        } catch (error) {
            return null;
        }
    }
    return null;
}

// Client version and visitor id the page announced (ytcfg); the continuation request repeats them.
function parseClient(text) {
    let version = /"INNERTUBE_CLIENT_VERSION":"([^"]+)"/.exec(text);
    let visitor = /"VISITOR_DATA":"([^"]+)"/.exec(text);
    let visitorData = "";
    if (visitor) {
        try {
            visitorData = decodeURIComponent(visitor[1]);
        } catch (error) {
            visitorData = visitor[1];
        }
    }
    return { v: version ? version[1] : "", vd: visitorData };
}

// Depth-first walk over the page data; `visit(key, value)` sees every object property.
function walk(node, visit) {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) {
        for (let i = 0; i < node.length; i++) walk(node[i], visit);
        return;
    }
    for (let key in node) {
        if (!Object.prototype.hasOwnProperty.call(node, key)) continue;
        let value = node[key];
        if (value && typeof value === "object") {
            visit(key, value);
            walk(value, visit);
        }
    }
}

// Pages with tabs (hashtag, channel) keep other tabs' continuations too: read only the selected tab.
function selectedTab(data) {
    let found = null;
    walk(data, function (key, value) {
        if (!found && key === "tabRenderer" && value.selected && value.content) found = value.content;
    });
    return found || data;
}

function imageUrl(url) {
    let value = String(url || "");
    if (value.indexOf("//") === 0) value = "https:" + value;
    return value;
}

// accessibilityText: "<title>, 474 nghìn lượt xem – phát video ngắn" or "<title>, 3,8 triệu lượt xem, 5 tháng trước –
// phát video ngắn" (English: "<title>, 474K views - play Short"). Lists without a title line only have this text.
function titleFromAccessibility(text) {
    let value = String(text || "").trim();
    value = value.replace(/\s+[–—-]\s+[^–—-]*$/, "");
    value = value.replace(/,\s*\d[^,]*(?:trước|ago)\s*$/i, "");
    value = value.replace(/,\s*\d[\d.,]*\s*\S*\s*(?:lượt xem|views?)\s*$/i, "");
    value = value.replace(/,\s*(?:không có lượt xem|no views)\s*$/i, "");
    return value.trim();
}

function itemFromLockup(lockup, author) {
    let command = (lockup.onTap && lockup.onTap.innertubeCommand) || {};
    let endpoint = command.reelWatchEndpoint || {};
    let id = endpoint.videoId || "";
    if (!id) {
        let path = command.commandMetadata && command.commandMetadata.webCommandMetadata
            && command.commandMetadata.webCommandMetadata.url;
        id = videoId(WEB_URL + String(path || ""));
    }
    if (!id) return null;

    let overlay = lockup.overlayMetadata || {};
    let name = (overlay.primaryText && overlay.primaryText.content) || titleFromAccessibility(lockup.accessibilityText);
    let parts = [];
    let rows = [overlay.secondaryText ? [{ text: overlay.secondaryText }] : null,
        overlay.secondRow && overlay.secondRow.metadataParts];
    rows.forEach(function (row) {
        (row || []).forEach(function (part) {
            let content = part && part.text && part.text.content;
            if (content && parts.indexOf(content) < 0) parts.push(content);
        });
    });

    let thumb = lockup.thumbnailViewModel || {};
    if (thumb.thumbnailViewModel) thumb = thumb.thumbnailViewModel;
    let sources = (thumb.image && thumb.image.sources) || [];
    let frames = (endpoint.thumbnail && endpoint.thumbnail.thumbnails) || [];
    let cover = (sources[0] && sources[0].url) || (frames[0] && frames[0].url) || ("https://i.ytimg.com/vi/" + id + "/hqdefault.jpg");

    return {
        id: id,
        name: name || ("Short " + id),
        link: shortsLink(id),
        cover: imageUrl(cover),
        description: parts.join(" · "),
        author: author || "",
        host: WEB_URL,
        type: "short"
    };
}

// Older list markup still served on some pages.
function itemFromReel(reel, author) {
    let id = reel.videoId || "";
    if (!id) return null;
    let name = (reel.headline && (reel.headline.simpleText || runsText(reel.headline))) || "";
    let views = (reel.viewCountText && (reel.viewCountText.simpleText || runsText(reel.viewCountText))) || "";
    let thumbs = (reel.thumbnail && reel.thumbnail.thumbnails) || [];
    let cover = thumbs.length ? thumbs[thumbs.length - 1].url : ("https://i.ytimg.com/vi/" + id + "/hqdefault.jpg");
    return {
        id: id,
        name: name || ("Short " + id),
        link: shortsLink(id),
        cover: imageUrl(cover),
        description: views,
        author: author || "",
        host: WEB_URL,
        type: "short"
    };
}

function runsText(node) {
    return ((node && node.runs) || []).map(function (run) { return run.text || ""; }).join("");
}

// Shorts and the last continuation (token + endpoint) found under `root`, without duplicates.
function readShorts(root, author) {
    let items = [];
    let seen = {};
    let next = null;
    walk(root, function (key, value) {
        let item = null;
        if (key === "shortsLockupViewModel") item = itemFromLockup(value, author);
        else if (key === "reelItemRenderer") item = itemFromReel(value, author);
        else if (key === "continuationItemRenderer") {
            let endpoint = value.continuationEndpoint || {};
            let token = endpoint.continuationCommand && endpoint.continuationCommand.token;
            let api = endpoint.commandMetadata && endpoint.commandMetadata.webCommandMetadata
                && endpoint.commandMetadata.webCommandMetadata.apiUrl;
            if (token && /^\/youtubei\/v1\/(browse|search)$/.test(api || "")) next = { api: api, token: token };
        }
        if (item && !seen[item.id]) {
            seen[item.id] = true;
            items.push(item);
        }
    });
    return { items: items, next: next };
}

// `data2` for the app: everything the next continuation request needs, as a JSON string.
function nextState(next, client, author) {
    if (!next || !client.v) return null;
    return JSON.stringify({ api: next.api, token: next.token, v: client.v, vd: client.vd, author: author || "" });
}

function parseState(page) {
    let text = String(page || "").trim();
    if (text.charAt(0) !== "{") return null;
    try {
        let state = JSON.parse(text);
        return state && state.token && state.api ? state : null;
    } catch (error) {
        return null;
    }
}

function publicItems(items) {
    return items.map(function (item) {
        return {
            name: item.name,
            link: item.link,
            cover: item.cover,
            description: item.description,
            author: item.author,
            host: item.host,
            type: item.type
        };
    });
}

// First page of a Shorts list: hashtag, channel or search page.
function shortsPage(url) {
    let response = fetch(url, { headers: pageHeaders(), timeout: 20000 });
    let text = response.text() || "";
    let blocked = blockedReason(text, response.url || url);
    if (blocked) return Response.error(blocked);
    if (!response.ok) return Response.error("YouTube trả lỗi HTTP " + response.status + " cho " + url);

    let data = parseInitialData(text);
    if (!data) return Response.error("Không đọc được dữ liệu trang YouTube (" + url + "): trang có thể đã đổi giao diện.");
    let channel = data.metadata && data.metadata.channelMetadataRenderer;
    let author = (channel && channel.title) || "";
    let read = readShorts(selectedTab(data), author);
    let state = nextState(read.next, parseClient(text), author);
    if (read.items.length === 0) {
        if (state) return shortsContinuation(JSON.parse(state), 3);
        return Response.error("Trang này không có video Shorts nào.");
    }
    return Response.success(publicItems(read.items), state || "");
}

// Next page: the page's own continuation request. Pages that bring only long videos are skipped (up to `tries`).
function shortsContinuation(state, tries) {
    let attempts = tries || 3;
    for (let i = 0; i < attempts; i++) {
        let body = {
            context: { client: { clientName: "WEB", clientVersion: state.v, hl: "vi", gl: "VN", visitorData: state.vd } },
            continuation: state.token
        };
        let headers = pageHeaders();
        headers["Content-Type"] = "application/json";
        headers["Origin"] = WEB_URL;
        let url = WEB_URL + state.api + "?prettyPrint=false";
        let response = fetch(url, { method: "POST", headers: headers, body: JSON.stringify(body), timeout: 20000 });
        let text = response.text() || "";
        let blocked = blockedReason(text, url);
        if (blocked) return Response.error(blocked);
        if (!response.ok) return Response.error("YouTube trả lỗi HTTP " + response.status + " khi tải trang kế (" + url + ")");
        let data;
        try {
            data = JSON.parse(text);
        } catch (error) {
            return Response.error("YouTube trả dữ liệu trang kế không đọc được.");
        }
        let read = readShorts(data, state.author);
        let next = read.next ? JSON.stringify({ api: read.next.api, token: read.next.token, v: state.v, vd: state.vd, author: state.author || "" }) : null;
        if (read.items.length > 0) return Response.success(publicItems(read.items), next || "");
        if (!next) return Response.success([], "");
        state = JSON.parse(next);
    }
    return Response.success([], "");
}

// Title, channel and thumbnail of one video from the public oEmbed endpoint (also tells deleted / private / not
// embeddable videos apart).
function loadOembed(id) {
    let url = WEB_URL + "/oembed?format=json&url=" + encodeURIComponent(shortsLink(id));
    let response = fetch(url, { headers: pageHeaders(), timeout: 15000 });
    if (response.status === 401 || response.status === 403) {
        return { error: "Chủ video không cho phát nhúng nên không xem được trong app (" + shortsLink(id) + ")." };
    }
    if (!response.ok) return { error: "Không tìm thấy video YouTube " + id + " (đã xoá, riêng tư hoặc sai mã)." };
    try {
        return { info: response.json() };
    } catch (error) {
        return { error: "YouTube trả dữ liệu video không đọc được." };
    }
}

function itemFromOembed(id, info) {
    return {
        name: info.title || ("Short " + id),
        link: shortsLink(id),
        cover: imageUrl(info.thumbnail_url) || ("https://i.ytimg.com/vi/" + id + "/hqdefault.jpg"),
        description: info.author_name || "",
        author: info.author_name || "",
        host: WEB_URL,
        type: "short"
    };
}

// What the embedded player itself will say for this video when the app identifies itself: the embed page carries
// `embedded_player_response` with `previewPlayabilityStatus`. Returns "" when it plays, else the reason.
function embedProblem(id) {
    let url = embedUrl(id);
    let response = fetch(url, {
        headers: { "Referer": APP_REFERER, "Accept-Language": "vi-VN,vi;q=0.9,en;q=0.8" },
        timeout: 20000
    });
    let text = response.text() || "";
    let blocked = blockedReason(text, url);
    if (blocked) return blocked;
    if (!response.ok) return "Trang phát nhúng YouTube trả lỗi HTTP " + response.status + " (" + url + ").";
    let status = embeddedStatus(text);
    if (!status || status.status === "OK") return "";
    let reason = status.reason || status.status;
    let code = status.errorCode ? " [" + status.errorCode + "]" : "";
    if (status.status === "LOGIN_REQUIRED") {
        return "YouTube yêu cầu đăng nhập để xem video này (" + shortsLink(id) + "): " + reason + code;
    }
    return "Trình phát nhúng YouTube báo: " + reason + code + " (" + shortsLink(id) + ")";
}

// `"embedded_player_response":"{\"previewPlayabilityStatus\":{...}}"` — a JSON string holding JSON.
function embeddedStatus(text) {
    let marker = "\"embedded_player_response\":\"";
    let start = text.indexOf(marker);
    if (start < 0) return null;
    start += marker.length;
    let end = start;
    while (end < text.length) {
        let ch = text.charAt(end);
        if (ch === "\\") {
            end += 2;
            continue;
        }
        if (ch === "\"") break;
        end++;
    }
    try {
        let inner = JSON.parse("\"" + text.substring(start, end) + "\"");
        let data = JSON.parse(inner);
        return data.previewPlayabilityStatus || data.playabilityStatus || null;
    } catch (error) {
        return null;
    }
}
