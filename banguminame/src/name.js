load('config.js');

function execute(url) {
    var sid = extractSubjectId(url);
    if (!sid) return Response.error("Link không phải trang tác phẩm Bangumi (/subject/<id>): " + url);

    var title = "";
    var subRes = fetch(API_BASE + "/v0/subjects/" + sid, { headers: bgmHeaders(), timeout: 15000 });
    if (subRes.ok) {
        var sub = subRes.json();
        title = (sub && (sub.name_cn || sub.name)) || "";
    }

    var charUrl = API_BASE + "/v0/subjects/" + sid + "/characters";
    var res = fetch(charUrl, { headers: bgmHeaders(), timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status + " " + charUrl);
    var list = res.json();
    if (!Array.isArray(list) || list.length === 0) {
        return Response.error("Tác phẩm chưa có danh sách nhân vật trên Bangumi");
    }

    var mainLines = [];
    var sideLines = [];
    var seen = {};
    for (var i = 0; i < list.length; i++) {
        var c = list[i];
        var rawName = String((c && c.name) || "").trim();
        if (!rawName || seen[rawName]) continue;
        seen[rawName] = true;
        var vi = translateToVi(rawName);
        var line = rawName + "=" + vi;
        if (c.relation === "主角") mainLines.push(line);
        else sideLines.push(line);
    }

    var packs = [];
    if (mainLines.length > 0) {
        packs.push({ title: "Nhân vật chính (" + mainLines.length + ")", source: "Bangumi", content: mainLines.join("\n"), link: WEB_BASE + "/subject/" + sid });
    }
    if (sideLines.length > 0) {
        packs.push({ title: "Nhân vật phụ (" + sideLines.length + ")", source: "Bangumi", content: sideLines.join("\n"), link: WEB_BASE + "/subject/" + sid });
    }
    var all = mainLines.concat(sideLines);
    if (all.length > 0) {
        packs.push({ title: "Tất cả nhân vật (" + all.length + ")", source: "Bangumi", content: all.join("\n"), link: WEB_BASE + "/subject/" + sid });
    }
    return Response.success({ title: title, packs: packs });
}
