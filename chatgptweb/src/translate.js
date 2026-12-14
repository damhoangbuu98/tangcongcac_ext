load("prompt.js");
load("page.js");

// Dịch bằng ChatGPT trên web (chatgpt.com) qua trình duyệt ẩn của tiện ích: mỗi lô mở một trang chat mới
// (?temporary-chat=true ⇒ đã đăng nhập thì là chat tạm, không vào lịch sử), gán prompt vào ô nhập, gửi, đọc câu trả lời
// từ DOM tới khi xong. Trình duyệt ẩn dùng chung cookie với app ⇒ đăng nhập ChatGPT ở nút "Mở trang đăng nhập" của
// Cấu hình tiện ích (hoặc ở AI ChatGPT Web của app) là ở đây dùng được. Chưa đăng nhập thì ChatGPT chỉ cho vài tin.
// Nhịp chờ theo client ChatGPT Web của app (ChatGPTWebClient+Turn).
// Thử thật 2026-12-14 (chưa đăng nhập, giả lập điện thoại): ?temporary-chat=true bị chuyển sang /auth/login ⇒ chưa đăng
// nhập thì mở lại trang chủ (trang ẩn danh, ô nhập vẫn đúng hợp đồng).

var ENGINE_LABEL = "ChatGPT Web";
var HOME_URL = "https://chatgpt.com/?temporary-chat=true";
var ANONYMOUS_URL = "https://chatgpt.com/";
var LOGIN_HINT = "vào Cấu hình tiện ích › Mở trang đăng nhập";
var POLL_MS = 500;
var SETTLE_MS = 1000;            // tin đã xong và chữ đứng yên chừng này ⇒ xong
var FALLBACK_SETTLE_MS = 8000;   // không còn dấu hiệu đang viết và chữ đứng yên chừng này ⇒ xong
var EMPTY_SETTLE_MS = 4000;      // tin đã xong mà vẫn rỗng chừng này ⇒ lỗi
var COMPOSER_TIMEOUT_MS = 30000; // chờ ô nhập sau khi mở trang
var READY_GRACE_MS = 3000;       // có ô nhập mà script trang chưa báo sẵn sàng chừng này ⇒ vẫn gửi
var CHALLENGE_TIMEOUT_MS = 15000;
var FILL_SETTLE_MS = 250;
var SUBMIT_BUTTON_TIMEOUT_MS = 3000;
var RESUBMIT_MS = 4000;
var LOGIN_PROMPT_MS = 8000;
var TURN_FAILURE_MS = 3000;
var IDLE_TIMEOUT_MS = 60000;     // trang không còn dấu hiệu sống chừng này ⇒ thôi
var MAX_MISSED_SNAPSHOTS = 8;

function execute(text, from, to, source, model, style) {
    var src = splitSource(text);
    if (!src.picked.length) { return Response.success(String(text || "")); }
    var lines = [];
    for (var i = 0; i < src.picked.length; i++) { lines.push(src.rows[src.picked[i]]); }
    var prompt = buildPrompt(lines, from, to);

    var browser = null;
    try {
        browser = Engine.newBrowser();
        browser.launch(HOME_URL, 20000);
        page(browser, "guard");
        var opened = waitForComposer(browser);
        if (opened.loginRedirect) {
            console.log("[" + ENGINE_LABEL + "] Chat tạm đòi đăng nhập ⇒ dùng trang ẩn danh");
            browser.launch(ANONYMOUS_URL, 20000);
            page(browser, "guard");
            opened = waitForComposer(browser);
        }
        if (opened.error) { return Response.error(opened.error); }
        var sent = sendPrompt(browser, prompt);
        if (sent.error) { return Response.error(sent.error); }
        var answer = readAnswer(browser, opened.baseline);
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

function page(browser, action, text) {
    return runInPage(browser, chatgptPage, { action: action, text: text || "" });
}

function gateError(snap) {
    if (snap.gateKind === "rate_limited") {
        var wait = retryAfterSeconds(snap.retryAfter);
        return ENGINE_LABEL + " báo hết lượt" + (wait > 0 ? ", thử lại sau " + Math.ceil(wait / 60) + " phút." : ", thử lại sau.");
    }
    if (snap.gateKind === "force_login") {
        return ENGINE_LABEL + " đòi đăng nhập: " + LOGIN_HINT + " để đăng nhập ChatGPT rồi dịch lại.";
    }
    var detail = snap.gateText || snap.gateKind || "không rõ lý do";
    return ENGINE_LABEL + " chặn lượt này: " + detail;
}

/** data-retry-after: số giây hoặc một mốc thời gian ISO 8601. Không đọc được ⇒ 0. */
function retryAfterSeconds(raw) {
    var value = String(raw || "").trim();
    if (!value) { return 0; }
    if (/^\d+(\.\d+)?$/.test(value)) { return Math.max(0, Math.ceil(parseFloat(value))); }
    var at = Date.parse(value);
    return isNaN(at) ? 0 : Math.max(0, Math.ceil((at - Date.now()) / 1000));
}

/** Trang chủ vừa nạp: chờ ô nhập; trang kiểm tra Cloudflare được chờ tự qua tới CHALLENGE_TIMEOUT_MS. */
function waitForComposer(browser) {
    var startedAt = Date.now();
    var composerSeenAt = 0;
    var challengeSeenAt = 0;
    var missed = 0;
    while (Date.now() - startedAt < COMPOSER_TIMEOUT_MS) {
        var snap = page(browser, "snapshot");
        if (!snap) {
            missed += 1;
            if (missed >= MAX_MISSED_SNAPSHOTS) {
                return { error: ENGINE_LABEL + ": trình duyệt ẩn không phản hồi (iOS có thể đã tạm dừng trang), thử lại." };
            }
        } else {
            missed = 0;
            if (snap.gated) { return { error: gateError(snap) }; }
            if ((snap.path || "").indexOf("/auth/") === 0) {
                return { loginRedirect: true,
                    error: ENGINE_LABEL + " đòi đăng nhập: " + LOGIN_HINT + " để đăng nhập ChatGPT rồi dịch lại." };
            }
            if (snap.composer) {
                if (!composerSeenAt) { composerSeenAt = Date.now(); }
                if (snap.ready || Date.now() - composerSeenAt >= READY_GRACE_MS) {
                    page(browser, "guard");
                    console.log("[" + ENGINE_LABEL + "] Ô nhập sẵn sàng sau " + (Date.now() - startedAt) + " ms (trang " +
                        (snap.signedIn ? "đã đăng nhập" : "ẩn danh") + ")");
                    return { baseline: snap.turnCount || 0 };
                }
            } else if (snap.challenge) {
                if (!challengeSeenAt) { challengeSeenAt = Date.now(); }
                if (Date.now() - challengeSeenAt >= CHALLENGE_TIMEOUT_MS) { return { error: challengeError() }; }
            }
        }
        sleep(POLL_MS);
    }
    if (challengeSeenAt) { return { error: challengeError() }; }
    return { error: ENGINE_LABEL + ": không thấy ô nhập trên trang (ChatGPT có thể đã đổi giao diện)." };
}

function challengeError() {
    return ENGINE_LABEL + ": trang kiểm tra trình duyệt (Cloudflare) không tự qua — " + LOGIN_HINT + ", qua bước kiểm tra rồi dịch lại.";
}

/** Gán prompt (paste, dự phòng execCommand) rồi gửi form; trang đã đăng nhập chỉ dựng nút gửi sau khi ô nhập có chữ. */
function sendPrompt(browser, prompt) {
    if (page(browser, "fill", prompt) !== true) {
        return { error: ENGINE_LABEL + ": không gán được chữ vào ô nhập." };
    }
    sleep(FILL_SETTLE_MS);
    var filled = page(browser, "snapshot");
    if (!filled || !(filled.draftLength > 0)) {
        console.log("[" + ENGINE_LABEL + "] Ô nhập chưa nhận chữ sau sự kiện paste — thử execCommand insertText");
        page(browser, "fillFallback", prompt);
        sleep(FILL_SETTLE_MS);
        filled = page(browser, "snapshot");
        if (!filled || !(filled.draftLength > 0)) {
            return { error: ENGINE_LABEL + ": ô nhập không nhận chữ." };
        }
    }
    var outcome = page(browser, "submit");
    var startedAt = Date.now();
    while ((outcome === "no-submit" || outcome === "busy") && Date.now() - startedAt < SUBMIT_BUTTON_TIMEOUT_MS) {
        sleep(300);
        outcome = page(browser, "submit");
    }
    if (outcome !== "submitted" && outcome !== "clicked") {
        return { error: ENGINE_LABEL + ": không gửi được câu hỏi (" + outcome + ")." };
    }
    return {};
}

function readAnswer(browser, baseline) {
    var timeout = turnTimeoutMs(180);
    var startedAt = Date.now();
    var lastAlive = startedAt;
    var lastChange = startedAt;
    var lastText = "";
    var sawNewTurn = false;
    var answerFound = false;
    var resubmitted = false;
    var missed = 0;
    while (true) {
        var now = Date.now();
        var snap = page(browser, "snapshot");
        if (!snap) {
            missed += 1;
            if (missed >= MAX_MISSED_SNAPSHOTS) {
                return { error: ENGINE_LABEL + ": trình duyệt ẩn không phản hồi (iOS có thể đã tạm dừng trang), thử lại." };
            }
            sleep(POLL_MS);
            continue;
        }
        missed = 0;
        if (snap.gated) { return { error: gateError(snap) }; }
        if (snap.submitError) { return { error: ENGINE_LABEL + " báo lỗi khi gửi: " + snap.submitError }; }
        var elapsed = now - startedAt;

        if (snap.turnCount > baseline) {
            if (!sawNewTurn) {
                sawNewTurn = true;
                lastChange = now;
            }
            answerFound = answerFound || snap.answerFound;
            var current = snap.text || "";
            if (current !== lastText) {
                lastText = current;
                lastChange = now;
                lastAlive = now;
            } else if (snap.streaming || (snap.generating && !snap.complete)) {
                lastAlive = now;
            }
            var stable = now - lastChange;
            var hasText = !!lastText.trim();
            if (snap.turnFailure && stable >= TURN_FAILURE_MS) {
                return { error: ENGINE_LABEL + " báo lượt lỗi (" + snap.turnFailure + ")." };
            }
            if (snap.complete) {
                if (hasText && stable >= SETTLE_MS) { return { text: lastText.trim() }; }
                if (!hasText && stable >= EMPTY_SETTLE_MS) { return { error: ENGINE_LABEL + " trả lời rỗng." }; }
            } else if (hasText && !snap.streaming && !snap.generating && stable >= FALLBACK_SETTLE_MS) {
                return { text: lastText.trim() };
            }
        } else if (snap.generating) {
            lastAlive = now;
        } else {
            if (!resubmitted && elapsed >= RESUBMIT_MS && snap.draftLength > 0) {
                resubmitted = true;
                var outcome = page(browser, "submit");
                console.log("[" + ENGINE_LABEL + "] Gửi rồi mà chưa có lượt mới, chữ còn trong ô nhập — gửi lại form: " + outcome);
            }
            if (snap.dialogOpen && elapsed >= LOGIN_PROMPT_MS) {
                return { error: ENGINE_LABEL + " mời đăng nhập (hết lượt dùng khi chưa đăng nhập): " + LOGIN_HINT + " để đăng nhập ChatGPT rồi dịch lại." };
            }
        }

        if (now - lastAlive > IDLE_TIMEOUT_MS || elapsed > timeout) {
            if (!sawNewTurn) {
                return { error: ENGINE_LABEL + ": không thấy tin trả lời mới (ChatGPT có thể đã đổi giao diện)." };
            }
            if (!answerFound) {
                return { error: ENGINE_LABEL + ": không thấy khối chữ trong tin trả lời (ChatGPT có thể đã đổi giao diện)." };
            }
            if (lastText.trim()) {
                console.log("[" + ENGINE_LABEL + "] Hết giờ khi trang còn đang viết ⇒ dùng phần đã có");
                return { text: lastText.trim() };
            }
            return { error: ENGINE_LABEL + " không trả lời trong " + Math.round(timeout / 1000) + " giây." };
        }
        sleep(POLL_MS);
    }
}
