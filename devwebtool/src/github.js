function execute(input, context) {
    var q = String((input && input.query) || "").trim();
    if (!q) return Response.error("Thiếu từ khoá hoặc owner/repo");
    var headers = { "Accept": "application/vnd.github+json", "User-Agent": "TangCongCac/1.0" };

    if (/^[a-z0-9_.-]+\/[a-z0-9_.-]+$/i.test(q)) {
        var repoRes = fetch("https://api.github.com/repos/" + q, { headers: headers, timeout: 12000 });
        if (!repoRes.ok) return Response.error("HTTP " + repoRes.status + " cho repo " + q);
        var r = repoRes.json();
        var readmeText = "";
        var rmRes = fetch("https://api.github.com/repos/" + q + "/readme", {
            headers: { "Accept": "application/vnd.github.raw+json", "User-Agent": "TangCongCac/1.0" },
            timeout: 12000
        });
        if (rmRes.ok) readmeText = String(rmRes.text() || "").substring(0, 4000);
        return Response.success({
            note: r.full_name,
            text: r.full_name + " (★ " + r.stargazers_count + ", forks " + r.forks_count + ")\n" +
                  (r.description || "") + "\n" + r.html_url + (readmeText ? "\n\n--- README ---\n" + readmeText : ""),
            results: [{ title: r.full_name, url: r.html_url, summary: r.description || "" }]
        });
    }

    var sRes = fetch("https://api.github.com/search/repositories?q=" + encodeURIComponent(q) + "&sort=stars&per_page=8", {
        headers: headers,
        timeout: 12000
    });
    if (!sRes.ok) return Response.error("HTTP " + sRes.status);
    var sj = sRes.json();
    var items = (sj && Array.isArray(sj.items)) ? sj.items : [];
    var results = items.map(function (it) {
        return {
            title: it.full_name + " (★ " + it.stargazers_count + ")",
            url: it.html_url,
            summary: String(it.description || "").substring(0, 200)
        };
    });
    return Response.success({ note: "GitHub (" + results.length + ")", results: results });
}
