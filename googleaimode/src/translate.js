load("prompt.js");
load("page.js");

// Dịch bằng Chế độ AI của Google: mỗi lô là một cuộc hỏi mới, câu hỏi nằm trong URL (google.com/search?udm=50&q=…),
// trình duyệt ẩn của tiện ích mở trang rồi đọc câu trả lời từ DOM tới khi xong. Trình duyệt ẩn dùng chung cookie với
// app ⇒ đã đăng nhập Google / đã qua xác minh ở app (hoặc ở nút "Mở trang đăng nhập" của tiện ích) thì ở đây cũng vậy.

var ENGINE_LABEL = "Chế độ AI Google";
var SEARCH_URL = "https://www.google.com/search?udm=50&hl=vi&q=";
// URL quá ~64 KB thì Google trả 413 (app đo thật); chừa phần cho prompt.
var MAX_QUERY_BYTES = 48000;
// Mỗi nhịp đọc gọi innerText cả trang ⇒ không đọc dày hơn mức này.
var POLL_MS = 600;
// Luật "xong" của app: chữ đứng yên ≥ 2 s và vùng trạng thái báo sẵn sàng (sau khi đã thấy nó tắt), hoặc đứng yên ≥ 8 s.
var SETTLE_MS = 2000;
var FALLBACK_SETTLE_MS = 8000;
// Số nhịp liền nhau trang không trả lời (mỗi nhịp callJs chờ tối đa ~5 s) thì thôi.
var MAX_MISSED_SNAPSHOTS = 8;

function execute(text, from, to, source, model, style) {
    var src = splitSource(text);
    if (!src.picked.length) { return Response.success(String(text || "")); }
    var lines = [];
    for (var i = 0; i < src.picked.length; i++) { lines.push(src.rows[src.picked[i]]); }

    var query;
    try {
        query = encodeURIComponent(buildPrompt(lines, from, to));
    } catch (e) {
        return Response.error(ENGINE_LABEL + ": không mã hoá được đoạn chữ để gửi.");
    }
    if (query.length > MAX_QUERY_BYTES) {
        return Response.error(ENGINE_LABEL + ": đoạn chữ quá dài cho một lượt (" + query.length + " byte) — giảm max_length.");
    }

    var browser = null;
    try {
        browser = Engine.newBrowser();
        browser.launch(SEARCH_URL + query, 20000);
        var answer = waitForAnswer(browser);
        if (answer.error) { return Response.error(answer.error); }
        var result = assembleResult(src, lines, parseAnswer(answer.text, lines.length), to, ENGINE_LABEL);
        if (result.error) { return Response.error(result.error); }
        return Response.success(result.text);
    } catch (e) {
        return Response.error(ENGINE_LABEL + ": lỗi khi chạy trang — " + e);
    } finally {
        if (browser) {
            try { browser.close(); } catch (e) {}
        }
    }
}

function waitForAnswer(browser) {
    var timeout = turnTimeoutMs(120);
    var startedAt = Date.now();
    var deadline = startedAt + timeout;
    var lastText = "";
    var lastTurnCount = -1;
    var changedAt = startedAt;
    var sawReadyOff = false;
    var missed = 0;
    while (Date.now() < deadline) {
        var snap = runInPage(browser, googlePageSnapshot);
        if (!snap) {
            missed += 1;
            if (missed >= MAX_MISSED_SNAPSHOTS) {
                return { error: ENGINE_LABEL + ": trình duyệt ẩn không phản hồi (iOS có thể đã tạm dừng trang), thử lại." };
            }
            sleep(POLL_MS);
            continue;
        }
        missed = 0;
        if ((snap.path || "").indexOf("/sorry") === 0) {
            return { error: ENGINE_LABEL + " đòi xác minh không phải robot: vào Cấu hình tiện ích › Mở trang đăng nhập để xác minh rồi dịch lại." };
        }
        if (snap.limited) {
            return { error: ENGINE_LABEL + " báo đã hết lượt trả lời AI, thử lại sau ít phút." };
        }
        if (snap.turnCount > 0 && snap.hasError) {
            return { error: ENGINE_LABEL + " báo lỗi, không tạo được câu trả lời." };
        }
        var now = Date.now();
        if (!snap.ready) { sawReadyOff = true; }
        if (snap.turnCount !== lastTurnCount) {
            lastTurnCount = snap.turnCount;
            changedAt = now;
        }
        var current = snap.text || "";
        if (current !== lastText) {
            lastText = current;
            changedAt = now;
        }
        if (snap.turnCount > 0 && lastText.trim()) {
            var stable = now - changedAt;
            if ((stable >= SETTLE_MS && snap.ready && sawReadyOff) || stable >= FALLBACK_SETTLE_MS) {
                return { text: cleanGoogleAnswer(lastText) };
            }
        }
        sleep(POLL_MS);
    }
    if (lastText.trim()) {
        console.log("[" + ENGINE_LABEL + "] Hết " + (timeout / 1000) + " s khi trang còn đang viết ⇒ dùng phần đã có");
        return { text: cleanGoogleAnswer(lastText) };
    }
    if (lastTurnCount <= 0) {
        return { error: ENGINE_LABEL + ": không thấy lượt trả lời trên trang (Google có thể đã đổi giao diện)." };
    }
    return { error: ENGINE_LABEL + " không trả lời trong " + (timeout / 1000) + " giây." };
}
