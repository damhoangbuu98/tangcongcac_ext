function execute(input, context) {
    var city = String((input && input.city) || "").trim();
    if (!city) return Response.error("Thiếu tên thành phố");

    var geoUrl = "https://geocoding-api.open-meteo.com/v1/search?name=" + encodeURIComponent(city) + "&count=1&language=vi&format=json";
    var geoRes = fetch(geoUrl, { timeout: 12000 });
    if (!geoRes.ok) return Response.error("HTTP " + geoRes.status + " khi tìm thành phố");
    var geoJson = geoRes.json();
    var loc = (geoJson && geoJson.results && geoJson.results[0]) ? geoJson.results[0] : null;
    if (!loc) return Response.error("Không tìm thấy địa điểm: " + city);

    var fcUrl = "https://api.open-meteo.com/v1/forecast?latitude=" + loc.latitude + "&longitude=" + loc.longitude +
        "&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weather_code" +
        "&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=5";
    var fcRes = fetch(fcUrl, { timeout: 12000 });
    if (!fcRes.ok) return Response.error("HTTP " + fcRes.status + " khi tải dự báo");
    var fc = fcRes.json();
    var cur = fc.current || {};
    var daily = fc.daily || {};

    var rows = [];
    var dates = daily.time || [];
    for (var i = 0; i < dates.length; i++) {
        rows.push([
            dates[i],
            (daily.temperature_2m_min[i] != null ? daily.temperature_2m_min[i] + "°C" : "-"),
            (daily.temperature_2m_max[i] != null ? daily.temperature_2m_max[i] + "°C" : "-"),
            (daily.precipitation_probability_max[i] != null ? daily.precipitation_probability_max[i] + "%" : "-")
        ]);
    }

    var place = [loc.name, loc.admin1, loc.country].filter(Boolean).join(", ");
    var summary = place + "\nHiện tại: " + cur.temperature_2m + "°C (cảm giác " + cur.apparent_temperature +
        "°C), độ ẩm " + cur.relative_humidity_2m + "%, gió " + cur.wind_speed_10m + " km/h.";

    return Response.success({
        note: loc.name + " · " + cur.temperature_2m + "°C",
        text: summary,
        table: { columns: ["Ngày", "Thấp nhất", "Cao nhất", "Xác suất mưa"], rows: rows }
    });
}
