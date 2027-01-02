load('config.js');

function execute() {
    var res = fetch(BASE_URL + "/danh-sach/truyen-moi", { headers: dtHeaders(), timeout: 15000 });
    var list = [];
    var seen = {};
    if (res.ok) {
        res.html().select("a[href*='/the-loai/']").forEach(function (a) {
            var href = String(a.attr("href") || "").trim();
            var title = String(a.text() || "").replace(/›/g, "").trim();
            if (!href || !title || seen[href]) return;
            seen[href] = true;
            list.push({ title: title, input: href, script: "gen.js" });
        });
    }
    if (list.length === 0) {
        var fallback = [
            ["Truyện Người Lớn", "/the-loai/truyen-nguoi-lon"],
            ["Truyện Loạn Luân", "/the-loai/truyen-sex-loan-luan"],
            ["Ngoại Tình", "/the-loai/ngoai-tinh"],
            ["Vụng Trộm", "/the-loai/vung-trom"],
            ["Phá Trinh", "/the-loai/pha-trinh"],
            ["Học Đường", "/the-loai/hoc-duong"],
            ["Hiếp Dâm", "/the-loai/hiep-dam"],
            ["Tập Thể", "/the-loai/tap-the"],
            ["Truyện Gay", "/the-loai/truyen-sex-gay"],
            ["Truyện Đam Mỹ", "/the-loai/truyen-dam-my"],
            ["Truyện Sex Ngắn", "/the-loai/truyen-sex-ngan"],
            ["Truyện Sex Audio", "/the-loai/truyen-sex-audio"]
        ];
        for (var i = 0; i < fallback.length; i++) {
            list.push({ title: fallback[i][0], input: fallback[i][1], script: "gen.js" });
        }
    }
    return Response.success(list);
}
