load('voice_list.js');

var DEFAULT_VOICE = "zh";

function execute(text, voice) {
    var cleanText = String(text || "").trim();
    if (!cleanText) return Response.error("Thiếu đoạn văn bản cần đọc");

    var lan = resolveVoice(voice);
    var spd = resolveSpeed();
    var url = "https://fanyi.baidu.com/gettts?lan=" + encodeURIComponent(lan) +
        "&text=" + encodeURIComponent(cleanText) +
        "&spd=" + encodeURIComponent(spd) +
        "&source=web";

    var res = fetch(url, {
        headers: {
            "User-Agent": UserAgent.chrome(),
            "Referer": "https://fanyi.baidu.com/"
        },
        timeout: 15000
    });
    if (!res.ok) {
        return Response.error("Baidu TTS lỗi HTTP " + res.status);
    }

    var ct = String(res.header("content-type") || "").toLowerCase();
    if (ct && ct.indexOf("audio") === -1 && ct.indexOf("octet-stream") === -1) {
        return Response.error("Baidu TTS không trả âm thanh (" + ct + ")");
    }

    var b64 = res.base64();
    if (!b64 || b64.length < 64) {
        return Response.error("Baidu TTS trả âm thanh rỗng");
    }
    return Response.success(b64);
}

function resolveSpeed() {
    var raw = (typeof SPEED !== "undefined" && SPEED) ? parseInt(String(SPEED).trim(), 10) : 3;
    if (isNaN(raw) || raw < 1) return "3";
    if (raw > 7) return "7";
    return String(raw);
}

function resolveVoice(voice) {
    var target = String(voice || "").trim();
    for (var i = 0; i < VOICES.length; i++) {
        if (VOICES[i].id === target) return VOICES[i].id;
    }
    return target || DEFAULT_VOICE;
}
