load('config.js');

function execute(keyword, page) {
    var kw = String(keyword || "").trim();
    if (!kw) return Response.error("Thiếu từ khoá tìm kiếm");
    var slug = encodeURIComponent(kw).replace(/%20/g, "+");
    var res = fetch(BASE_URL + "/tim-kiem/" + slug + ".chn", { timeout: 15000 });
    var items = res.ok ? parseNewsItems(res.html()) : [];
    if (items.length === 0) {
        var qLower = kw.toLowerCase();
        var seen = {};
        var feeds = ["/", "/ai.chn", "/mobile.chn", "/tin-ict.chn"];
        for (var i = 0; i < feeds.length; i++) {
            var fr = fetch(BASE_URL + feeds[i], { timeout: 12000 });
            if (!fr.ok) continue;
            parseNewsItems(fr.html()).forEach(function (it) {
                if (seen[it.link]) return;
                var hay = (it.name + " " + (it.description || "")).toLowerCase();
                if (hay.indexOf(qLower) >= 0) {
                    seen[it.link] = true;
                    items.push(it);
                }
            });
        }
    }
    return Response.success(items, "");
}
