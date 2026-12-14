// Ngôn ngữ của bộ dịch: zh / ja / ko chỉ làm nguồn, vi chỉ làm đích, en làm cả hai (mỗi mã một mục).
function execute() {
    return Response.success([
        { id: "zh", name: "Tiếng Trung", type: "from" },
        { id: "ja", name: "Tiếng Nhật", type: "from" },
        { id: "ko", name: "Tiếng Hàn", type: "from" },
        { id: "en", name: "Tiếng Anh" },
        { id: "vi", name: "Tiếng Việt", type: "to" }
    ]);
}
