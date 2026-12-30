load('config.js');

function execute(url) {
    var id = extractStoryId(url);
    if (!id) return Response.error("Không tìm thấy mã truyện Wattpad từ: " + url);
    var fields = "id,title,cover,description,completed,numParts,readCount,voteCount,tags,user(name,fullname),url";
    var res = fetch(API_V3 + "/stories/" + id + "?fields=" + encodeURIComponent(fields), { headers: wpHeaders(), timeout: 15000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var st = res.json();
    if (!st || !st.title) return Response.error("Không đọc được thông tin truyện");

    var author = st.user ? (st.user.fullname || st.user.name || "") : "";
    var info = [];
    info.push("Trạng thái: " + (st.completed ? "Hoàn thành" : "Đang cập nhật"));
    if (st.numParts) info.push("Số chương: " + st.numParts);
    if (st.readCount) info.push("Lượt đọc: " + st.readCount);
    if (st.voteCount) info.push("Bình chọn: " + st.voteCount);

    var genres = (st.tags || []).slice(0, 12).map(function (t) {
        return { title: String(t), input: "q:" + t, script: "gen.js" };
    });

    return Response.success({
        name: String(st.title).trim(),
        author: author,
        cover: st.cover || "",
        description: String(st.description || "").replace(/\n/g, "<br>"),
        detail: info.join("<br>"),
        ongoing: !st.completed,
        host: BASE_URL,
        genres: genres,
        suggests: genres.length > 0 ? [{ title: "Cùng chủ đề (#" + genres[0].title + ")", input: genres[0].input, script: "gen.js" }] : []
    });
}
