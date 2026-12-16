load('config.js');
load('page.js');

// A 精选 tab: `input` is the page path ("/jingxuan" or "/jingxuan/<category>"). Every load of the page brings a new batch
// of recommendations, so `data2` only counts pages and the app drops links it already has.
let CARD_WAIT_MS = 15000;
let POLL_MS = 700;
let SETTLE_MS = 1500;
let ENOUGH_CARDS = 12;
let MORE_WAIT_MS = 2500;

function execute(input, page) {
    let path = String(input || "").trim() || "/jingxuan";
    if (path.indexOf("http") === 0) path = path.replace(/^https?:\/\/[^\/?#]+/i, "");
    if (path.charAt(0) !== "/") path = "/" + path;
    let pageNumber = parseInt(page, 10) || 1;

    let browser = null;
    try {
        browser = Engine.newBrowser();
        // The mobile site has no 精选 waterfall: load the desktop one.
        browser.setUserAgent(UserAgent.chrome());
        browser.launch(WEB_URL + path, 20000);
        let snap = waitForCards(browser);
        if (!snap) return Response.error("Trình duyệt ẩn không đọc được trang Douyin, thử lại.");
        if (snap.cards.length > 0) {
            // One scroll for the next batch; keep the first read if it brings nothing.
            runInPage(browser, douyinScroll);
            sleep(MORE_WAIT_MS);
            let more = runInPage(browser, douyinCards);
            if (more && more.cards && more.cards.length > snap.cards.length) snap = more;
        }
        let items = mapCards(snap.cards);
        if (items.length > 0) return Response.success(items, String(pageNumber + 1));
        if (snap.verify) {
            return Response.error("Douyin đòi xác minh: vào Cấu hình tiện ích › Mở trang đăng nhập, làm bước xác minh rồi tải lại.");
        }
        if (snap.login) {
            return Response.error("Douyin đòi đăng nhập để xem trang này: vào Cấu hình tiện ích › Mở trang đăng nhập.");
        }
        return Response.error("Không thấy video nào trên trang Douyin (trang có thể đã đổi giao diện).");
    } catch (error) {
        return Response.error("Lỗi khi mở trang Douyin: " + error);
    } finally {
        if (browser) {
            try { browser.close(); } catch (error) {}
        }
    }
}

// Cards come in once the page's own feed request answers: read until there are enough, or the count stops growing.
function waitForCards(browser) {
    let deadline = Date.now() + CARD_WAIT_MS;
    let last = null;
    let lastCount = -1;
    let changedAt = Date.now();
    while (Date.now() < deadline) {
        let snap = runInPage(browser, douyinCards);
        if (snap && snap.cards) {
            last = snap;
            if (snap.cards.length !== lastCount) {
                lastCount = snap.cards.length;
                changedAt = Date.now();
            }
            if (snap.cards.length >= ENOUGH_CARDS) break;
            if (snap.cards.length > 0 && Date.now() - changedAt >= SETTLE_MS) break;
            if (snap.cards.length === 0 && snap.verify) break;
        }
        sleep(POLL_MS);
    }
    return last;
}

function mapCards(cards) {
    let items = [];
    let seen = {};
    for (let i = 0; i < (cards || []).length; i++) {
        let card = cards[i] || {};
        if (!card.id || seen[card.id]) continue;
        seen[card.id] = true;
        let info = [];
        if (card.duration) info.push(card.duration);
        if (card.author) info.push("@" + card.author);
        items.push({
            name: cleanTitle(card.title) || ("Video " + card.id),
            link: videoLink(card.id),
            cover: card.cover || "",
            description: info.join(" · "),
            author: card.author || "",
            type: "short"
        });
    }
    return items;
}
