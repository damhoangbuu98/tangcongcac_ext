load('config.js');

function execute(input, context) {
    var query = String((input && input.query) || "").trim();
    if (!query) return Response.error("Thiếu từ khoá cần tìm");
    var lang = wikiLang(input && input.lang);
    var api = "https://" + lang + ".wikipedia.org/w/api.php?action=query&list=search&srsearch=" +
        encodeURIComponent(query) + "&format=json&utf8=1&srlimit=8";
    var res = fetch(api, { headers: wikiHeaders(), timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var json = res.json();
    var list = (json && json.query && Array.isArray(json.query.search)) ? json.query.search : [];
    if (list.length === 0) {
        return Response.success({ note: "Wikipedia (" + lang + ")", text: "Không tìm thấy kết quả cho \"" + query + "\"." });
    }

    var results = list.map(function (item) {
        var title = String(item.title || "");
        var url = "https://" + lang + ".wikipedia.org/wiki/" + encodeURIComponent(title.replace(/ /g, "_"));
        return {
            title: title,
            url: url,
            summary: stripHtml(item.snippet || "").substring(0, 280)
        };
    });

    return Response.success({
        note: "Wikipedia (" + lang + ")",
        results: results
    });
}
