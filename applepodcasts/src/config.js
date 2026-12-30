var BASE_URL = "https://podcasts.apple.com";
var ITUNES_URL = "https://itunes.apple.com";

function defaultCountry() {
    var c = typeof COUNTRY !== "undefined" ? String(COUNTRY) : "Việt Nam (vn)";
    var m = /\(([a-z]{2})\)/i.exec(c);
    return m ? m[1].toLowerCase() : "vn";
}

function extractPodcastId(url) {
    var s = String(url || "").trim();
    var m = /\/id(\d+)/i.exec(s) || /^(\d+)$/.exec(s);
    return m ? m[1] : "";
}

function lookupPodcast(id) {
    var res = fetch(ITUNES_URL + "/lookup?id=" + encodeURIComponent(id) + "&entity=podcast", { timeout: 15000 });
    if (!res.ok) return { error: "HTTP " + res.status };
    var json = res.json();
    var list = (json && Array.isArray(json.results)) ? json.results : [];
    if (list.length === 0) return { error: "Không tìm thấy podcast id=" + id };
    return { info: list[0] };
}

function stripCdataAndEntities(str) {
    var s = String(str || "");
    s = s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1");
    s = s.replace(/<[^>]+>/g, " ");
    s = s.replace(/&amp;/g, "&")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"')
        .replace(/&#39;|&apos;/g, "'");
    return s.replace(/\s+/g, " ").trim();
}

function extractTag(block, tagName) {
    var re = new RegExp("<" + tagName + "(?:\\s[^>]*)?>([\\s\\S]*?)<\\/" + tagName + ">", "i");
    var m = re.exec(block);
    return m ? stripCdataAndEntities(m[1]) : "";
}

function extractAttr(tagHtml, attrName) {
    var re = new RegExp(attrName + "\\s*=\\s*[\"']([^\"']+)[\"']", "i");
    var m = re.exec(tagHtml);
    return m ? m[1].replace(/&amp;/g, "&") : "";
}
