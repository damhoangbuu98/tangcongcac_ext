// Mã chạy TRONG trang ChatGPT (chatgpt.com) — chép theo hợp đồng trang của app (ChatGPTWebPageContract +
// HiddenWebAnswerTextScript, đã thử thật 2026-11-17), cho cả hai kiểu trang:
// - trang ẩn danh bản mobile: ô nhập textarea[data-mobile-composer-prompt], tin li[data-message-role="assistant"] có
//   data-message-streaming / data-message-complete, chữ trong [data-assistant-markdown-root];
// - trang đã đăng nhập: ô nhập form[data-chatgpt-composer] [contenteditable="true"], lượt [data-talvt-turn-state]
//   (in_progress → complete), chữ trong [data-dil-response].
// Cổng chặn [data-gate-kind] (rate_limited / force_login / forbidden); dialog[open] (trừ hộp cookie) = hộp mời đăng
// nhập sau vài tin ẩn danh; trang kiểm tra Cloudflare.
// Cả hàm được gửi vào trang bằng toString() nên phải tự chứa mọi thứ nó dùng, và trả CHUỖI JSON.

function chatgptPage(request) {
    var action = request && request.action;
    var text = (request && request.text) || "";

    function __composer() {
        var list = document.querySelectorAll('textarea[data-mobile-composer-prompt], textarea[name="prompt"]');
        for (var i = 0; i < list.length; i++) {
            if (!list[i].disabled && !list[i].hidden) { return list[i]; }
        }
        var form = document.querySelector('form[data-chatgpt-composer]');
        return form ? form.querySelector('[contenteditable="true"]') : null;
    }
    function __newestTurn() {
        var turns = document.querySelectorAll('[data-talvt-turn-state]');
        return turns.length ? turns[turns.length - 1] : null;
    }
    function __isStop(submit) {
        var stop = submit.getAttribute('data-stop-label');
        return !!stop && submit.getAttribute('aria-label') === stop;
    }
    function __flat(value, max) {
        return (value || "").replace(/\s+/g, ' ').trim().substring(0, max);
    }
    // Duyệt cây DOM thật, không innerText / getComputedStyle (không ép trang tính lại layout). Xuống dòng mềm là text
    // node "\n" (white-space: pre-line) ⇒ giữ "\n"; li ⇒ "- " / "N. ", h1…h6 ⇒ "#", ô bảng nối " | ", khối code ⇒ ```.
    function __collectText(root) {
        var out = "";
        var pendingBreaks = 0;
        var pendingPrefix = "";
        var inItem = 0;
        var inCell = 0;
        var skip = { BUTTON: 1, SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, INPUT: 1, TEMPLATE: 1, svg: 1, SVG: 1, AUDIO: 1, VIDEO: 1 };
        var soft = { DIV: 1, SECTION: 1, LI: 1, TR: 1, UL: 1, OL: 1, ARTICLE: 1 };
        var hard = { P: 1, H1: 1, H2: 1, H3: 1, H4: 1, H5: 1, H6: 1, PRE: 1, BLOCKQUOTE: 1, TABLE: 1 };
        function brk(n) { if (inCell === 0 && n > pendingBreaks) { pendingBreaks = n; } }
        function emit(value) {
            if (!value) { return; }
            if (out.length > 0 && pendingBreaks > 0) { out += pendingBreaks > 1 ? "\n\n" : "\n"; }
            pendingBreaks = 0;
            if (pendingPrefix) { out += pendingPrefix; pendingPrefix = ""; }
            out += value;
        }
        function fence(code, lang) {
            brk(2);
            emit("```" + lang + "\n" + (code || "").replace(/\n+$/, '') + "\n```");
            brk(2);
        }
        function walk(n) {
            if (n.nodeType === 3) {
                var value = n.nodeValue.replace(/[ \t\r\f]+/g, ' ');
                if (inCell > 0) { value = value.replace(/\n+/g, ' '); }
                if (pendingBreaks > 0 || out.length === 0) { value = value.replace(/^[ \n]+/, ''); }
                emit(value);
                return;
            }
            if (n.nodeType !== 1) { return; }
            var tag = n.tagName;
            if (skip[tag] || n.hidden || n.getAttribute('aria-hidden') === 'true') { return; }
            if (n.hasAttribute('data-message-content-controls') || n.getAttribute('data-markdown-copy') === 'exclude') { return; }
            if (n.classList && n.classList.contains('code-block-decoration')) { return; }
            if (tag === 'BR') { brk(1); return; }
            if (n.hasAttribute('data-chatgpt-copy-code')) { fence(n.getAttribute('data-chatgpt-copy-code'), ""); return; }
            if (tag === 'PRE') {
                var code = n.querySelector('code');
                fence(n.textContent, (code && code.getAttribute('data-code-language')) || "");
                return;
            }
            for (var k = n.firstElementChild; k; k = k.nextElementSibling) {
                if (k.tagName === 'PRE') { walk(k); return; }
            }
            var isHard = !!hard[tag];
            var isSoft = !!soft[tag];
            if (isHard) { brk(inItem > 0 ? 1 : 2); } else if (isSoft) { brk(1); }
            var isCell = tag === 'TD' || tag === 'TH';
            if (tag === 'LI') {
                var parent = n.parentElement;
                if (parent && parent.tagName === 'OL') {
                    var index = 1;
                    for (var s = n.previousElementSibling; s; s = s.previousElementSibling) { if (s.tagName === 'LI') { index += 1; } }
                    pendingPrefix = index + ". ";
                } else {
                    pendingPrefix = "- ";
                }
                inItem += 1;
            }
            if (isCell) { if (n.previousElementSibling) { emit(" | "); } inCell += 1; }
            if (/^H[1-6]$/.test(tag)) { pendingPrefix = new Array(parseInt(tag.charAt(1), 10) + 1).join('#') + " "; }
            for (var c = n.firstChild; c; c = c.nextSibling) { walk(c); }
            if (isCell) { inCell -= 1; }
            if (tag === 'LI') { inItem -= 1; pendingPrefix = ""; }
            if (isHard) { brk(inItem > 0 ? 1 : 2); } else if (isSoft) { brk(1); }
        }
        walk(root);
        return out.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
    }

    // Không cho trang focus phần tử nào (focus trong WebView ẩn giành bàn phím của app). App gắn đoạn này lúc document
    // bắt đầu; tiện ích chỉ chạy được sau khi trang nạp ⇒ gắn ngay rồi bỏ focus phần tử trang đã kịp focus.
    function focusGuard() {
        if (!window.__fbFocusGuard) {
            window.__fbFocusGuard = true;
            window.__fbAllowFocus = false;
            window.__fbNativeFocus = HTMLElement.prototype.focus;
            try { HTMLElement.prototype.focus = function () {}; } catch (e) {}
            document.addEventListener('focusin', function (event) {
                if (window.__fbAllowFocus) { return; }
                try { if (event.target && event.target.blur) { event.target.blur(); } } catch (e) {}
            }, true);
        }
        try {
            var active = document.activeElement;
            if (active && active !== document.body && active.blur) { active.blur(); }
        } catch (e) {}
        return true;
    }

    function snapshot() {
        var out = { path: location.pathname, signedIn: false, turnCount: 0, text: "", answerFound: false, complete: false,
            streaming: false, generating: false, turnFailure: "", composer: false, ready: false, draftLength: 0,
            gated: false, gateKind: "", gateText: "", retryAfter: "", submitError: "", dialogOpen: false, challenge: false };
        try {
            var composer = __composer();
            out.composer = !!composer;
            out.signedIn = composer ? composer.tagName !== 'TEXTAREA' : !!document.querySelector('form[data-chatgpt-composer]');
            if (out.signedIn) {
                out.ready = !!composer;
                if (composer) { out.draftLength = (composer.textContent || "").length; }
                out.turnCount = document.querySelectorAll('[data-conversation-role="assistant"]').length;
                var turn = __newestTurn();
                if (turn) {
                    var state = turn.getAttribute('data-talvt-turn-state') || "";
                    var answered = !!turn.querySelector('[data-conversation-role="assistant"]');
                    out.complete = answered && state === 'complete';
                    out.streaming = state === 'in_progress';
                    out.generating = out.streaming;
                    if (state && state !== 'complete' && state !== 'in_progress') { out.turnFailure = state; }
                    var bodies = turn.querySelectorAll('[data-dil-response]');
                    if (bodies.length) {
                        out.answerFound = true;
                        out.text = __collectText(bodies[bodies.length - 1]);
                    }
                }
            } else {
                if (composer) { out.draftLength = composer.value.length; }
                out.ready = document.documentElement.hasAttribute('data-octane-home-behavior-ready') || document.readyState === 'complete';
                var submit = document.querySelector('[data-composer-submit]');
                if (submit) { out.generating = __isStop(submit); }
                var status = document.querySelector('[data-composer-submission-status]');
                if (status && !status.hidden) { out.submitError = __flat(status.textContent, 160); }
                var messages = document.querySelectorAll('[data-message-role="assistant"]');
                out.turnCount = messages.length;
                if (messages.length) {
                    var newest = messages[messages.length - 1];
                    out.complete = newest.hasAttribute('data-message-complete');
                    out.streaming = newest.hasAttribute('data-message-streaming');
                    var root = newest.querySelector('[data-assistant-markdown-root]');
                    out.answerFound = !!root;
                    out.text = root ? __collectText(root) : "";
                }
            }
            out.gated = document.documentElement.hasAttribute('data-conversation-gated');
            var panel = document.querySelector('[data-gate-kind]');
            if (panel) {
                out.gated = true;
                out.gateKind = panel.getAttribute('data-gate-kind') || "";
                out.gateText = __flat(panel.textContent, 200);
                var retry = panel.querySelector('[data-retry-after]');
                if (retry) { out.retryAfter = retry.getAttribute('data-retry-after') || ""; }
            }
            // Hộp hỏi cookie (dialog#cookie-consent, thử thật 2026-12-14) không phải hộp mời đăng nhập.
            out.dialogOpen = !!document.querySelector('dialog[open]:not(#cookie-consent)');
            out.challenge = /^just a moment/i.test(document.title || "") || !!document.querySelector('#challenge-form, #challenge-running, #cf-challenge-running, iframe[src*="challenges.cloudflare.com"]');
        } catch (e) { out.error = String(e); }
        return out;
    }

    // textarea ⇒ setter gốc + sự kiện input; vùng soạn thảo ⇒ sự kiện paste tự dựng. Không focus ô nhập.
    function fill(value) {
        var t = __composer();
        if (!t) { return false; }
        if (t.tagName === 'TEXTAREA') {
            var setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
            setter.call(t, value);
            t.dispatchEvent(new Event('input', { bubbles: true }));
            return true;
        }
        try {
            var data = new DataTransfer();
            data.setData('text/plain', value);
            t.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
        } catch (e) {}
        return true;
    }

    // Dự phòng khi paste không vào: execCommand('insertText') cần ô nhập được focus trong tích tắc.
    function fillFallback(value) {
        var t = __composer();
        if (!t || t.tagName === 'TEXTAREA') { return false; }
        var done = false;
        window.__fbAllowFocus = true;
        try {
            (window.__fbNativeFocus || HTMLElement.prototype.focus).call(t);
            done = document.execCommand('insertText', false, value) !== false;
        } catch (e) {}
        window.__fbAllowFocus = false;
        try { t.blur(); } catch (e) {}
        return done;
    }

    // Gửi form của ô nhập. Không gửi khi trang còn đang viết lượt trước (bấm lúc đó là bấm "Dừng").
    function submit() {
        var t = __composer();
        if (!t) { return "no-composer"; }
        var form = t.tagName === 'TEXTAREA' ? t.form : document.querySelector('form[data-chatgpt-composer]');
        if (!form) { return "no-composer"; }
        var button;
        if (t.tagName === 'TEXTAREA') {
            button = form.querySelector('[data-composer-submit]');
            if (button && __isStop(button)) { return "busy"; }
        } else {
            var turn = __newestTurn();
            if (turn && turn.getAttribute('data-talvt-turn-state') === 'in_progress') { return "busy"; }
            button = form.querySelector('button[type="submit"]:not([disabled])');
            if (!button) { return "no-submit"; }
        }
        try {
            if (button) { form.requestSubmit(button); } else { form.requestSubmit(); }
            return "submitted";
        } catch (e) {}
        if (button) { button.click(); return "clicked"; }
        return "no-submit";
    }

    var result;
    try {
        if (action === "guard") { result = focusGuard(); }
        else if (action === "snapshot") { result = snapshot(); }
        else if (action === "fill") { result = fill(text); }
        else if (action === "fillFallback") { result = fillFallback(text); }
        else if (action === "submit") { result = submit(); }
        else { result = { error: "không rõ thao tác " + action }; }
    } catch (e) {
        result = { error: String(e) };
    }
    return JSON.stringify(result);
}
