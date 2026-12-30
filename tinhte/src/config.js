var BASE_URL = "https://tinhte.vn";
var API_BASE = BASE_URL + "/appforo/index.php";

function getOtt(forceRefresh) {
    if (!forceRefresh) {
        var cached = cacheStorage.getItem("tinhte_ott");
        if (cached) return cached;
    }
    var res = fetch(BASE_URL + "/", { timeout: 15000 });
    if (!res.ok) return "";
    var html = res.text();
    var m = /"ott"\s*:\s*"([^"]+)"/.exec(html);
    if (!m) return "";
    cacheStorage.setItem("tinhte_ott", m[1]);
    return m[1];
}

function apiFetch(queryPart, options) {
    var ott = getOtt(false);
    if (!ott) return { ok: false, status: 401, error: "Không lấy được token từ Tinh Tế" };
    var opts = options || {};
    var isPost = opts.method === "POST";
    var url = API_BASE + "?" + queryPart;
    if (!isPost) {
        url += (queryPart.indexOf("?") >= 0 ? "&" : "&") + "oauth_token=" + encodeURIComponent(ott);
    }
    var reqOpts = { method: opts.method || "GET", timeout: 15000 };
    if (isPost) {
        var body = opts.body || {};
        body.oauth_token = ott;
        reqOpts.body = body;
    }
    var res = fetch(url, reqOpts);
    if (res.status === 401 || res.status === 403) {
        ott = getOtt(true);
        if (ott) {
            if (isPost) {
                reqOpts.body.oauth_token = ott;
            } else {
                url = API_BASE + "?" + queryPart + "&oauth_token=" + encodeURIComponent(ott);
            }
            res = fetch(url, reqOpts);
        }
    }
    return res;
}

function hydrateThreads(ids) {
    if (!ids || ids.length === 0) return [];
    var res = apiFetch("threads/&thread_ids=" + ids.join(","));
    if (!res.ok) return [];
    var json = res.json();
    return (json && Array.isArray(json.threads)) ? json.threads : [];
}

function mapThreads(threads) {
    var out = [];
    for (var i = 0; i < threads.length; i++) {
        var t = threads[i];
        var link = (t.links && t.links.permalink) ? t.links.permalink : (t.thread_id ? (BASE_URL + "/thread/" + t.thread_id + "/") : "");
        var title = String(t.thread_title || "").trim();
        if (!link || !title) continue;
        var cover = (t.thread_thumbnail && t.thread_thumbnail.link) || (t.thread_image && t.thread_image.link) || "";
        var desc = "";
        if (t.first_post && t.first_post.post_body_plain_text) {
            desc = String(t.first_post.post_body_plain_text).replace(/\s+/g, " ").trim().substring(0, 140);
        }
        out.push({
            name: title,
            link: link,
            cover: cover,
            author: t.creator_username || "",
            description: desc,
            time: t.thread_create_date ? String(t.thread_create_date) : "",
            replies: t.thread_post_count ? String(t.thread_post_count) : "",
            views: t.thread_view_count ? String(t.thread_view_count) : "",
            type: "forum",
            host: BASE_URL
        });
    }
    return out;
}

function extractThreadId(url) {
    var s = String(url || "").trim();
    var m = /\.(\d+)\/?(?:[?#].*)?$/.exec(s) || /\/threads?\/(\d+)/i.exec(s) || /thread_id=(\d+)/i.exec(s);
    return m ? m[1] : "";
}
