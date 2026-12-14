// Ghép prompt và đọc câu trả lời theo mã dòng [n] — dùng chung cho các tiện ích dịch bằng trang AI (Chế độ AI Google,
// ChatGPT Web). Phần dặn dò (PROMPT) người dùng sửa được ở Cấu hình tiện ích; luật định dạng [n] luôn được thêm vào
// để bản dịch khớp đúng từng dòng gốc (app chia chương theo dòng, lệch số dòng là phải dịch lại).

var LANGUAGE_NAMES = {
    zh: "tiếng Trung",
    en: "tiếng Anh",
    ja: "tiếng Nhật",
    ko: "tiếng Hàn",
    vi: "tiếng Việt"
};

var DEFAULT_PROMPT = "Bạn là dịch giả truyện. Dịch các dòng {from} dưới đây sang {to}: dịch đủ từng câu, không tóm tắt, " +
    "không bỏ ý, không giải thích; văn phong truyện tự nhiên, xưng hô hợp ngữ cảnh; tên người, địa danh, môn phái, " +
    "công pháp dịch theo âm Hán Việt (khi dịch sang tiếng Việt) và giữ nhất quán.";

// Mã dòng có thể bị AI bọc: "- [3] …", "3. [3] …", "**[3]** …", "### [3] …", "[3]: …".
var LINE_MARKER = /^\s*(?:#{1,6}\s*)?(?:[-*•>]\s*)?(?:\d+[.)]\s+)?(?:\*\*|__)?\[\s*(\d+)\s*\](?:\*\*|__)?\s*[:：.\-–—]?\s*(.*)$/;
var HAN_CHAR = /[㐀-鿿豈-﫿]/;

function languageName(id, fallback) {
    if (!id) { return fallback; }
    var key = String(id).toLowerCase().split(/[-_]/)[0];
    return LANGUAGE_NAMES[key] || String(id);
}

function promptTemplate() {
    var raw = (typeof PROMPT === "string") ? PROMPT.trim() : "";
    return raw || DEFAULT_PROMPT;
}

/** Số giây chờ tối đa một lượt (ô TIMEOUT), kẹp trong [30, 300]. */
function turnTimeoutMs(fallbackSeconds) {
    var seconds = parseInt(typeof TIMEOUT !== "undefined" ? TIMEOUT : "", 10);
    if (!(seconds > 0)) { seconds = fallbackSeconds; }
    return Math.max(30, Math.min(300, seconds)) * 1000;
}

/**
 * Chạy hàm `fn` trong trang đang mở và đọc kết quả. `fn` phải tự chứa mọi thứ nó dùng (gửi bằng toString()) và trả
 * `JSON.stringify(...)` — callJs của app chỉ trả chữ. Trang không phản hồi / không đọc được ⇒ `null`.
 */
function runInPage(browser, fn, arg) {
    var call = "(" + fn.toString() + ")(" + (arguments.length > 2 ? JSON.stringify(arg) : "") + ")";
    var raw = browser.callJs(call, 0);
    if (!raw) { return null; }
    try { return JSON.parse(raw); } catch (e) { return null; }
}

/** Tách chữ app gửi thành các dòng; chỉ dòng có chữ được đánh mã và gửi đi. */
function splitSource(text) {
    var rows = String(text || "").replace(/\r\n?/g, "\n").split("\n");
    var picked = [];
    for (var i = 0; i < rows.length; i++) {
        if (rows[i].trim()) { picked.push(i); }
    }
    return { rows: rows, picked: picked };
}

function buildPrompt(lines, from, to) {
    var numbered = [];
    for (var i = 0; i < lines.length; i++) {
        numbered.push("[" + (i + 1) + "] " + lines[i].trim());
    }
    var instruction = promptTemplate()
        .split("{from}").join(languageName(from, "ngôn ngữ gốc"))
        .split("{to}").join(languageName(to, "tiếng Việt"));
    var format = "Định dạng bắt buộc: mỗi dòng bên dưới mở đầu bằng mã [số]. Trả về đúng " + lines.length +
        " dòng theo đúng thứ tự; mỗi dòng giữ nguyên mã [số] ở đầu rồi tới bản dịch của chính dòng đó. " +
        "Không gộp, không tách, không bỏ dòng nào; không viết gì khác ngoài các dòng đã dịch.";
    var body = format + "\n\n" + numbered.join("\n");
    if (instruction.indexOf("{text}") >= 0) {
        return instruction.split("{text}").join(body);
    }
    return instruction + "\n" + body;
}

function cleanLine(value) {
    return String(value || "").replace(/\*\*|__/g, "").replace(/\s+/g, " ").trim();
}

/**
 * Đọc câu trả lời thành `count` dòng theo mã [n]. Dòng không có mã nằm giữa hai dòng có mã được nối vào dòng trước
 * (AI xuống dòng giữa một câu); dòng không mã ở đầu / cuối là lời mở đầu / kết ⇒ bỏ. Không thấy mã nào mà số dòng
 * khớp ⇒ lấy theo thứ tự. Trả `{ lines, missing }` — `missing` là chỉ số các dòng không có bản dịch.
 */
function parseAnswer(answer, count) {
    var rows = String(answer || "").replace(/\r\n?/g, "\n").split("\n");
    var map = {};
    var found = 0;
    var plain = [];
    var last = 0;
    var pending = [];
    for (var i = 0; i < rows.length; i++) {
        var match = LINE_MARKER.exec(rows[i]);
        if (match) {
            if (last > 0 && pending.length) {
                map[last] = cleanLine(map[last] + " " + pending.join(" "));
            }
            pending = [];
            var n = parseInt(match[1], 10);
            var value = cleanLine(match[2]);
            if (n >= 1 && n <= count) {
                if (map[n] === undefined) {
                    found += 1;
                    map[n] = value;
                } else if (value) {
                    map[n] = cleanLine(map[n] + " " + value);
                }
                last = n;
            } else {
                last = 0;
            }
            continue;
        }
        var text = cleanLine(rows[i]);
        if (!text) { continue; }
        plain.push(text);
        if (last > 0) { pending.push(text); }
    }
    if (found === 0 && plain.length === count) {
        return { lines: plain, missing: [] };
    }
    var lines = [];
    var missing = [];
    for (var k = 1; k <= count; k++) {
        if (map[k]) {
            lines.push(map[k]);
        } else {
            lines.push(null);
            missing.push(k - 1);
        }
    }
    return { lines: lines, missing: missing };
}

/** Dòng AI bỏ sót: sang tiếng Việt thì dịch QT, còn lại giữ chữ gốc. */
function fallbackLine(text, to) {
    if (String(to || "").toLowerCase().indexOf("vi") === 0 && typeof Qt !== "undefined") {
        try {
            var result = Qt.translate(text, "vp");
            if (result && result.translateText) { return result.translateText; }
        } catch (e) {}
    }
    return text;
}

/**
 * Ghép kết quả về đúng bố cục chữ app gửi (dòng trống giữ nguyên). Bỏ sót quá 1/4 số dòng (hoặc cả lô) ⇒ báo lỗi để
 * app dịch QT và hiện dải báo — AI có thể đã tóm tắt thay vì dịch.
 */
function assembleResult(source, sourceLines, parsed, to, engineLabel) {
    var total = sourceLines.length;
    // Dòng "dịch" y nguyên chữ Hán gốc = AI chép lại câu hỏi (hoặc trang đọc nhầm phần câu hỏi) ⇒ coi như bỏ sót.
    var target = String(to || "").toLowerCase();
    if (target.indexOf("vi") === 0 || target.indexOf("en") === 0) {
        for (var j = 0; j < total; j++) {
            var line = parsed.lines[j];
            if (line !== null && HAN_CHAR.test(line) && cleanLine(line) === cleanLine(sourceLines[j])) {
                parsed.lines[j] = null;
                parsed.missing.push(j);
            }
        }
    }
    var missing = parsed.missing.length;
    if (missing === total || missing > Math.max(1, Math.floor(total / 4))) {
        return { error: engineLabel + " bỏ sót " + missing + "/" + total + " dòng (có thể đã tóm tắt thay vì dịch)." };
    }
    if (missing > 0) {
        console.log("[" + engineLabel + "] Bỏ sót " + missing + "/" + total + " dòng ⇒ dịch QT các dòng đó");
    }
    var rows = source.rows.slice();
    for (var i = 0; i < source.picked.length; i++) {
        var translated = parsed.lines[i];
        rows[source.picked[i]] = translated !== null ? translated : fallbackLine(sourceLines[i], to);
    }
    return { text: rows.join("\n") };
}
