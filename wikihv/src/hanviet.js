load('config.js');

function execute(input, context) {
    var word = String((input && input.word) || "").trim();
    if (!word) return Response.error("Thiếu chữ Hán cần tra");
    if (word.length > 30) word = word.substring(0, 30);

    var parts = [];
    var hvUrl = "https://hvdic.thivien.net/whv/" + encodeURIComponent(word);
    var res = fetch(hvUrl, { headers: { "User-Agent": UserAgent.chrome() }, timeout: 15000 });
    if (res.ok) {
        var doc = res.html();
        doc.select(".hvres-ads, .hvres-animation, .hvres-poem, script, style").remove();
        doc.select(".hvres").forEach(function (box) {
            var head = box.select(".hvres-word").text().trim();
            var def = box.select(".hvres-definition").text().replace(/\s+/g, " ").trim();
            var details = box.select(".hvres-details").text().replace(/\s+/g, " ").trim();
            var line = [];
            if (head) line.push(head);
            if (def) line.push(def);
            if (details) line.push(details);
            var combined = line.join("\n").trim();
            if (combined && parts.indexOf(combined) < 0) parts.push(combined);
        });
    }

    if (parts.length === 0) {
        var wiktUrl = "https://vi.wiktionary.org/w/api.php?action=query&prop=extracts&explaintext=true&titles=" +
            encodeURIComponent(word) + "&format=json&utf8=1";
        var wRes = fetch(wiktUrl, { headers: wikiHeaders(), timeout: 15000 });
        if (wRes.ok) {
            var wJson = wRes.json();
            var pages = (wJson && wJson.query && wJson.query.pages) ? wJson.query.pages : {};
            var keys = Object.keys(pages);
            if (keys.length > 0 && keys[0] !== "-1" && pages[keys[0]].extract) {
                parts.push(String(pages[keys[0]].extract).trim().substring(0, 3000));
            }
        }
    }

    if (parts.length === 0) {
        return Response.success({ note: "Hán-Việt", text: "Không tìm thấy mục từ cho \"" + word + "\"." });
    }
    return Response.success({
        note: "Hán-Việt",
        text: parts.join("\n\n---\n\n").substring(0, 6000)
    });
}
