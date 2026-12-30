load('voice_list.js');

var DEFAULT_VOICE = "Zhiyu";

function execute(text, voice) {
    var cleanText = String(text || "").trim();
    if (!cleanText) return Response.error("Thiếu đoạn văn bản cần đọc");

    var speaker = resolveVoice(voice);
    var body = "msg=" + encodeURIComponent(cleanText) +
        "&lang=" + encodeURIComponent(speaker) +
        "&source=ttsmp3";

    var res = fetch("https://ttsmp3.com/makemp3_new.php", {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            "User-Agent": UserAgent.chrome(),
            "Referer": "https://ttsmp3.com/"
        },
        body: body,
        timeout: 15000
    });
    if (!res.ok) {
        return Response.error("TTSMP3 lỗi HTTP " + res.status);
    }

    var json;
    try {
        json = res.json();
    } catch (e) {
        return Response.error("TTSMP3 giải mã phản hồi lỗi: " + e.message);
    }
    if (!json || json.Error !== 0 || !json.URL) {
        return Response.error("TTSMP3 lỗi: " + ((json && json.Text) ? json.Text : "không tạo được âm thanh"));
    }

    var audioRes = fetch(json.URL, {
        headers: {
            "User-Agent": UserAgent.chrome(),
            "Referer": "https://ttsmp3.com/"
        },
        timeout: 15000
    });
    if (!audioRes.ok) {
        return Response.error("Tải MP3 từ TTSMP3 lỗi HTTP " + audioRes.status);
    }

    var b64 = audioRes.base64();
    if (!b64 || b64.length < 64) {
        return Response.error("TTSMP3 trả âm thanh rỗng");
    }
    return Response.success(b64);
}

function resolveVoice(voice) {
    var target = String(voice || "").trim();
    for (var i = 0; i < VOICES.length; i++) {
        if (VOICES[i].id === target) return VOICES[i].id;
    }
    return target || DEFAULT_VOICE;
}
