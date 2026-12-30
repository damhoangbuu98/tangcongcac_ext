load('config.js');

function execute(url) {
    var res = fetch(url, { headers: wtHeaders(), timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var doc = res.html();
    var data = [];
    doc.select("#_listUl li a").forEach(function (a) {
        var href = a.attr("href");
        var name = a.select(".subj span").first().text().trim() || a.select(".subj").first().text().trim();
        if (!href || !name) return;
        data.push({ name: name, url: href, host: BASE_URL });
    });
    data.reverse();
    return Response.success(data);
}
