load('voice_list.js');

var DEFAULT_BASE_URL = "https://tiktok-tts.weilnet.workers.dev";
var DEFAULT_VOICE = "BV074_streaming";

function execute(text, voice) {
    var cleanText = String(text || "").trim();
    if (!cleanText) return Response.error("Thiếu đoạn văn bản cần đọc");

    var base = resolveBaseUrl();
    var voiceId = resolveVoice(voice);

    var res = fetch(base + "/api/generation", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "User-Agent": UserAgent.chrome()
        },
        body: JSON.stringify({
            text: cleanText,
            voice: voiceId
        }),
        timeout: 15000
    });
    if (!res.ok) {
        return Response.error("TikTok TTS lỗi HTTP " + res.status);
    }

    try {
        var json = res.json();
        if (json && json.success && json.data) {
            return Response.success(json.data);
        }
        return Response.error("TikTok TTS lỗi: " + ((json && json.error) ? json.error : "không trả âm thanh"));
    } catch (e) {
        return Response.error("TikTok TTS giải mã JSON lỗi: " + e.message);
    }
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
