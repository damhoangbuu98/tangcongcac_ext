function execute(input, context) {
    var from = String((input && input.from) || "USD").trim().toUpperCase();
    var to = String((input && input.to) || "VND").trim().toUpperCase();
    var amount = parseFloat(input && input.amount != null ? input.amount : 1);
    if (isNaN(amount) || amount <= 0) amount = 1;

    var res = fetch("https://open.er-api.com/v6/latest/" + encodeURIComponent(from), { timeout: 12000 });
    if (!res.ok) return Response.error("HTTP " + res.status);
    var json = res.json();
    if (!json || json.result !== "success" || !json.rates) {
        return Response.error("Không lấy được tỉ giá cho " + from);
    }
    var rate = json.rates[to];
    if (typeof rate !== "number") return Response.error("Không hỗ trợ mã tiền: " + to);

    var converted = amount * rate;
    var majors = ["VND", "USD", "CNY", "JPY", "EUR", "KRW", "GBP"];
    var rows = [];
    for (var i = 0; i < majors.length; i++) {
        var code = majors[i];
        if (typeof json.rates[code] === "number") {
            rows.push([code, String(json.rates[code]), (amount * json.rates[code]).toFixed(2)]);
        }
    }

    return Response.success({
        note: "1 " + from + " = " + rate + " " + to,
        text: amount + " " + from + " = " + converted.toFixed(2) + " " + to + "\nCập nhật: " + (json.time_last_update_utc || ""),
        table: { columns: ["Tiền tệ", "Tỉ giá (1 " + from + ")", "Quy đổi (" + amount + " " + from + ")"], rows: rows }
    });
}
