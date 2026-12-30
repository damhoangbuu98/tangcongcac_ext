var WEB_BASE = "https://bgm.tv";
var API_BASE = "https://api.bgm.tv";

function bgmHeaders() {
    return {
        "Accept": "application/json",
        "User-Agent": "TangCongCac/1.0 (https://github.com/damhoangbuu98/tangcongcac_ext)"
    };
}

function extractSubjectId(url) {
    var m = /\/subject\/(\d+)/i.exec(String(url || "")) || /^(\d+)$/.exec(String(url || "").trim());
    return m ? m[1] : "";
}

function translateToVi(text) {
    var s = String(text || "").trim();
    if (!s) return "";
    try {
        if (typeof Qt !== "undefined" && Qt && typeof Qt.translate === "function") {
            var out = String(Qt.translate(s, "vi") || "").trim();
            if (out) return out;
        }
    } catch (e) {}
    return s;
}
