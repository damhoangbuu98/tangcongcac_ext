function wikiLang(inputLang) {
    var l = String(inputLang || "").trim().toLowerCase();
    if (l === "vi" || l === "en" || l === "zh") return l;
    var cfg = typeof WIKI_LANG !== "undefined" ? String(WIKI_LANG || "").trim().toLowerCase() : "vi";
    return (cfg === "en" || cfg === "zh") ? cfg : "vi";
}

function wikiHeaders() {
    return {
        "Accept": "application/json",
        "User-Agent": "TangCongCac/1.0 (https://github.com/damhoangbuu98/tangcongcac_ext)"
    };
}

function stripHtml(html) {
    return Html.parse("<div>" + String(html || "") + "</div>").text().replace(/\s+/g, " ").trim();
}
