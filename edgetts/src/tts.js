load('voice_list.js');

var DEFAULT_BASE_URL = "https://tranvanhung203-edge-tts-api.hf.space";
var DEFAULT_VOICE = "vi-VN-HoaiMyNeural";

function execute(text, voice) {
    var cleanText = String(text || "").trim();
    if (!cleanText) return Response.error("Thiếu đoạn văn bản cần đọc");

    var base = resolveBaseUrl();
    var voiceId = resolveVoice(voice);
    var url = base + "/tts?text=" + encodeURIComponent(cleanText) +
        "&provider=edge" +
        "&voice=" + encodeURIComponent(voiceId) +
        "&rate=" + encodeURIComponent("+0%") +
        "&volume=" + encodeURIComponent("+0%") +
        "&pitch=" + encodeURIComponent("+0Hz");

    var res = fetch(url, {
        headers: { "User-Agent": UserAgent.chrome() },
        timeout: 20000
    });
    if (!res.ok) {
        return Response.error("Edge TTS lỗi HTTP " + res.status);
    }

    var ct = String(res.header("content-type") || "").toLowerCase();
    if (ct && ct.indexOf("audio") === -1 && ct.indexOf("octet-stream") === -1) {
        return Response.error("Edge TTS không trả âm thanh (" + ct + ")");
    }

    var b64 = res.base64();
    if (!b64 || b64.length < 64) {
        return Response.error("Edge TTS trả âm thanh rỗng");
    }
    return Response.success(b64);
}

function resolveBaseUrl() {
    var raw = (typeof BASE_URL !== "undefined" && BASE_URL) ? String(BASE_URL).trim() : DEFAULT_BASE_URL;
    if (!/^https?:\/\//i.test(raw)) raw = "https://" + raw;
    while (raw.length > 1 && raw.charAt(raw.length - 1) === "/") {
        raw = raw.slice(0, -1);
    }
    return raw || DEFAULT_BASE_URL;
}

function resolveVoice(voice) {
    var target = String(voice || "").trim();
    for (var i = 0; i < VOICES.length; i++) {
        if (VOICES[i].id === target) return VOICES[i].id;
    }
    return target || DEFAULT_VOICE;
}
