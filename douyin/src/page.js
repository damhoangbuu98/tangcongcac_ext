// Code run INSIDE the 精选 page (www.douyin.com/jingxuan) by the hidden browser. Each function is sent with toString(),
// so it must hold everything it uses, and it returns a STRING (callJs only passes text back): the JSON is
// URI-encoded so that nothing in a caption can be read as markup on the way out.
//
// Checked in a real browser on 2026-12-16 without login: every card is `.discover-video-card-item[data-aweme-id]`,
// the caption is `[data-feed-ad-click-refer="title"]`, the author `[data-feed-ad-click-refer="name"]` ("@name"), the
// cover `img.discover-video-card-img`, the duration a leaf text "mm:ss". Category tabs are `[role="tab"]` panes and
// only the active pane (`.semi-tabs-pane-active`) holds cards.

function douyinCards() {
    var out = { path: location.pathname, cards: [], verify: false, login: false };
    try {
        var scope = document.querySelector(".semi-tabs-pane-active") || document;
        var nodes = scope.querySelectorAll("[data-aweme-id]");
        if (!nodes.length) { nodes = document.querySelectorAll("[data-aweme-id]"); }
        var seen = {};
        for (var i = 0; i < nodes.length; i++) {
            var node = nodes[i];
            var id = node.getAttribute("data-aweme-id") || "";
            if (!/^\d{8,}$/.test(id) || seen[id]) { continue; }
            seen[id] = 1;
            var img = node.querySelector("img.discover-video-card-img") || node.querySelector("img");
            var title = node.querySelector('[data-feed-ad-click-refer="title"]');
            var name = node.querySelector('[data-feed-ad-click-refer="name"]');
            var duration = "";
            var leaves = node.querySelectorAll("div, span");
            for (var k = 0; k < leaves.length; k++) {
                if (leaves[k].children.length) { continue; }
                var text = (leaves[k].textContent || "").trim();
                if (/^\d{1,2}(:\d{2}){1,2}$/.test(text)) { duration = text; break; }
            }
            out.cards.push({
                id: id,
                title: ((title && title.textContent) || (img && img.getAttribute("alt")) || "").trim(),
                cover: (img && (img.currentSrc || img.getAttribute("src"))) || "",
                author: ((name && name.textContent) || "").replace(/^\s*@/, "").trim(),
                duration: duration
            });
        }
        // Slider check of the site (verifycenter iframe) shown on screen — every page keeps a hidden "nocaptcha"
        // iframe, so only a visible one counts — or the login panel ("扫码登录" = scan to log in).
        var checks = document.querySelectorAll('#captcha_container, .captcha_verify_container, [class*="captcha-verify"], iframe[src*="verifycenter"], iframe[src*="captcha"]');
        for (var c = 0; c < checks.length; c++) {
            if (checks[c].offsetWidth > 0 && checks[c].offsetHeight > 0) { out.verify = true; break; }
        }
        var body = (document.body && document.body.innerText) || "";
        out.login = body.indexOf("登录后即可") >= 0 || body.indexOf("扫码登录") >= 0;
    } catch (e) {
        out.error = String(e);
    }
    return encodeURIComponent(JSON.stringify(out));
}

// Scrolls the waterfall (an inner element, not the window) so the page loads its next batch of cards.
function douyinScroll() {
    var best = null;
    var height = 0;
    var all = document.querySelectorAll("div");
    for (var i = 0; i < all.length; i++) {
        var node = all[i];
        if (node.scrollHeight > node.clientHeight + 200 && node.scrollHeight > height) {
            var overflow = getComputedStyle(node).overflowY;
            if (overflow === "auto" || overflow === "scroll") { best = node; height = node.scrollHeight; }
        }
    }
    if (best) { best.scrollTop = best.scrollHeight; }
    window.scrollTo(0, document.body ? document.body.scrollHeight : 0);
    return encodeURIComponent(JSON.stringify({ scrolled: !!best }));
}

// Runs `fn` in the open page and reads its URI-encoded JSON. No answer or unreadable ⇒ null.
function runInPage(browser, fn) {
    var raw = null;
    try {
        raw = browser.callJs("(" + fn.toString() + ")()", 5000);
    } catch (e) {
        return null;
    }
    if (raw && typeof raw !== "string" && typeof raw.text === "function") { raw = raw.text(); }
    raw = String(raw || "").trim();
    if (!raw) { return null; }
    try {
        return JSON.parse(raw.charAt(0) === "%" ? decodeURIComponent(raw) : raw);
    } catch (e) {
        try { return JSON.parse(decodeURIComponent(raw)); } catch (e2) { return null; }
    }
}
