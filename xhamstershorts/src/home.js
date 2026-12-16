// Shorts-only source: just the two xHamster shorts listings.
function execute() {
    return Response.success([
        { title: "Shorts hay nhất", input: "/shorts/best", script: "shorts.js" },
        { title: "Shorts mới", input: "/shorts/newest", script: "shorts.js" }
    ]);
}
