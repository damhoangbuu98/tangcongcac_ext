var BASE_URL = "https://librivox.org";
var API_BASE = BASE_URL + "/api/feed/audiobooks/";

function extractBookId(url) {
    var m = /[?&]id=(\d+)/.exec(String(url || "")) || /^(\d+)$/.exec(String(url || "").trim());
    return m ? m[1] : "";
}

function cleanText(html) {
    return Html.parse("<div>" + String(html || "") + "</div>").text().replace(/\s+/g, " ").trim();
}

function formatAuthors(authors) {
    if (!Array.isArray(authors)) return "";
    return authors.map(function (a) {
        return [a.first_name, a.last_name].filter(Boolean).join(" ").trim();
    }).filter(Boolean).join(", ");
}

function mapBooks(books) {
    var out = [];
    for (var i = 0; i < books.length; i++) {
        var b = books[i];
        if (!b || !b.id || !b.title) continue;
        var desc = [];
        if (b.language) desc.push(b.language);
        if (b.totaltime) desc.push(b.totaltime);
        if (b.num_sections) desc.push(b.num_sections + " chương");
        if (b.description) desc.push(cleanText(b.description).substring(0, 100));
        out.push({
            name: b.title,
            link: API_BASE + "?format=json&id=" + b.id,
            author: formatAuthors(b.authors),
            description: desc.join(" · "),
            host: BASE_URL
        });
    }
    return out;
}
