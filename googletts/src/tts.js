load('voice_list.js');

function execute(text, voice) {
    var cleanText = String(text || "").trim();
    if (!cleanText) return Response.error("Thiếu đoạn văn bản cần đọc");
    var lang = resolveLanguage(voice);

    var ttsUrl = "https://translate.google.com/translate_tts?ie=UTF-8&q=" +
        encodeURIComponent(cleanText) + "&tl=" + encodeURIComponent(lang) + "&client=tw-ob";
    var res = fetch(ttsUrl, {
        headers: { "User-Agent": UserAgent.chrome(), "Referer": "https://translate.google.com/" },
        timeout: 15000
    });
    if (res.ok) {
        var b64 = res.base64();
        if (b64 && b64.length > 64) return Response.success(b64);
    }

    var payload = JSON.stringify([[["jQ1olc", JSON.stringify([cleanText, lang, null, "null"]), null, "generic"]]]);
    var batchRes = fetch("https://translate.google.com/_/TranslateWebserverUi/data/batchexecute", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": UserAgent.chrome() },
        body: "f.req=" + encodeURIComponent(payload),
        timeout: 15000
    });
    if (!batchRes.ok) {
        return Response.error("HTTP " + (res.ok ? batchRes.status : res.status));
    }
    try {
        var raw = batchRes.text().replace(/^\)\]\}'/, "").trim();
        var outer = JSON.parse(raw);
        var inner = JSON.parse(outer[0][2]);
        if (inner && inner[0]) return Response.success(inner[0]);
    } catch (e) {
        return Response.error("Không giải mã được âm thanh TTS: " + e.message);
    }
    return Response.error("Google TTS không trả dữ liệu âm thanh");
}

function resolveLanguage(voice) {
    var target = String(voice || "").trim();
    for (var i = 0; i < VOICES.length; i++) {
        if (VOICES[i].id === target) return VOICES[i].language;
    }
    return target || "vi";
}
