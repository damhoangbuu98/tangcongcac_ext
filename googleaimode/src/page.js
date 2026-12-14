// Mã chạy TRONG trang Chế độ AI của Google (google.com/search?udm=50) — chép theo hợp đồng trang của app
// (GoogleAIModePageContract, đã thử thật 2026-10-26): mỗi lượt là [data-scope-id="turn"], phần trả lời trong
// [data-subtree="aimc"], tiêu đề lặp lại câu hỏi có data-ignore-copy, chữ trạng thái / lỗi theo hl=vi. Khác bản của
// app: bỏ phần ô nhập / mstk (tiện ích chỉ mở lượt mới, không nối tiếp cuộc chat).
// Hàm được gửi vào trang bằng toString() nên phải tự chứa mọi thứ nó dùng, và trả CHUỖI JSON (callJs của app chỉ trả
// chữ).

function googlePageSnapshot() {
    var READY = "Chế độ AI đã sẵn sàng trả lời";
    var FAILED = "Đã xảy ra lỗi nên không tạo được nội dung";
    var LIMIT = "đã đạt đến giới hạn về số lượng yêu cầu";

    function countLimit(text) {
        var hay = (text || "").toLowerCase();
        var count = 0;
        var at = hay.indexOf(LIMIT);
        while (at >= 0) {
            count += 1;
            at = hay.indexOf(LIMIT, at + LIMIT.length);
        }
        return count;
    }

    // Chữ chỉ dành cho trình đọc màn hình (thử thật 2026-12-14: Google tô sáng một cụm bằng <mark> và chèn hai span
    // " [Bắt đầu phần được đánh dấu] " / " [Kết thúc phần được đánh dấu] " — position:absolute, clip rect(0…), 1×1 px).
    function isScreenReaderOnly(n, cs) {
        if (cs.position !== "absolute" && cs.position !== "fixed") { return false; }
        if ((cs.clip || "").indexOf("rect(0") === 0) { return true; }
        if (/inset\(\s*50%/.test(cs.clipPath || "")) { return true; }
        return cs.overflow === "hidden" && n.offsetWidth <= 1 && n.offsetHeight <= 1;
    }

    // Duyệt cây DOM thật: bỏ phần ẩn, [data-ignore-copy], nút (chip trích dẫn), svg; khối ⇒ xuống dòng, li ⇒ "- ".
    // Không bỏ [role="button"]: tên thực thể trong câu trả lời là <span role="button">.
    function collectText(root) {
        var parts = [];
        var skip = { BUTTON: 1, SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, INPUT: 1, TEMPLATE: 1, svg: 1, SVG: 1 };
        function walk(n) {
            if (n.nodeType === 3) { parts.push(n.nodeValue.replace(/\s+/g, " ")); return; }
            if (n.nodeType !== 1) { return; }
            if (skip[n.tagName] || n.hasAttribute("data-ignore-copy")) { return; }
            var cs = window.getComputedStyle(n);
            if (cs.display === "none" || cs.visibility === "hidden" || isScreenReaderOnly(n, cs)) { return; }
            if (n.tagName === "BR") { parts.push("\n"); return; }
            var block = /^(block|flex|grid|list-item|table)/.test(cs.display);
            if (block) { parts.push("\n"); }
            if (n.tagName === "LI") { parts.push("- "); }
            if (/^H[1-6]$/.test(n.tagName)) { parts.push("### "); }
            for (var c = n.firstChild; c; c = c.nextSibling) { walk(c); }
            if (block) { parts.push("\n"); }
        }
        walk(root);
        return parts.join("").replace(/[ \t]+\n/g, "\n").replace(/\n[ \t]+/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
    }

    var out = { path: location.pathname, turnCount: 0, text: "", answerFound: false, hasError: false,
        limited: false, ready: false };
    try {
        var bodyText = (document.body && document.body.innerText) || "";
        var turns = document.querySelectorAll('[data-scope-id="turn"]');
        out.turnCount = turns.length;
        var inTurns = 0;
        for (var k = 0; k < turns.length; k++) { inTurns += countLimit(turns[k].innerText); }
        // Câu giới hạn nằm ngoài mọi khối lượt = thông báo của trang. Trang mới mở chỉ có lượt của tiện ích nên câu
        // giới hạn trong lượt mới nhất cũng tính.
        if (countLimit(bodyText) > inTurns) { out.limited = true; }
        var lives = document.querySelectorAll("[aria-live]");
        for (var i = 0; i < lives.length; i++) {
            if ((lives[i].textContent || "").trim() === READY) { out.ready = true; break; }
        }
        if (turns.length) {
            var newest = turns[turns.length - 1];
            out.hasError = (newest.innerText || "").indexOf(FAILED) >= 0;
            if (countLimit(newest.innerText) > 0) { out.limited = true; }
            var answer = newest.querySelector('[data-subtree="aimc"]');
            out.answerFound = !!answer;
            out.text = answer ? collectText(answer) : "";
        }
    } catch (e) {
        out.error = String(e);
    }
    return JSON.stringify(out);
}

/** Đoạn cuối mở đầu bằng các cụm này là câu gợi ý hỏi tiếp của Google, không phải bản dịch. */
var GOOGLE_SUGGESTION_PREFIXES = ["Bạn có muốn", "Bạn có cần", "Nếu bạn cần", "Nếu bạn muốn", "Bạn muốn tôi"];

function cleanGoogleAnswer(raw) {
    var lines = String(raw || "").split("\n");
    while (lines.length && !lines[lines.length - 1].trim()) { lines.pop(); }
    if (lines.length) {
        var last = lines[lines.length - 1].trim();
        for (var i = 0; i < GOOGLE_SUGGESTION_PREFIXES.length; i++) {
            if (last.indexOf(GOOGLE_SUGGESTION_PREFIXES[i]) === 0) { lines.pop(); break; }
        }
    }
    return lines.join("\n").trim();
}
