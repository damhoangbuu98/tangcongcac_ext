load('config.js');

function execute(keyword, page) {
    var kw = String(keyword || "").trim();
    if (!kw) return Response.error("Thiếu từ khoá tìm kiếm");
    var url = BASE_URL + "/en/search?keyword=" + encodeURIComponent(kw);
    var res = fetch(url, { headers: wtHeaders(), timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var items = parseWebtoonList(res.html());
    return Response.success(items, "");
}
