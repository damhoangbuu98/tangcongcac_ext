# tangcongcac_ext

Kho tiện ích video, âm thanh và dịch cho FreeBook.

Thêm kho trong app bằng link:

```
https://raw.githubusercontent.com/damhoangbuu98/tangcongcac_ext/main/plugin.json
```

| Tiện ích | Thư mục | Nguồn | Nội dung |
|---|---|---|---|
| MissAV | `missav/` | missav.ai | 18+ |
| 123AV | `123av/` | 123av.com | 18+ |
| xHamster | `xhamster/` | xhamster.com | 18+ |
| Pornhub | `pornhub/` | pornhub.com | 18+ |
| YanHH3D | `yanhh3d/` | yanhh3d.plus | Hoạt hình Trung Quốc |
| AnimeHay | `animehay/` | animehay16.site | Anime Vietsub, hoạt hình Trung Quốc |
| Zing MP3 | `zingmp3/` | zingmp3.vn | Âm thanh: nhạc 128 kbps, lời bài hát, bài gợi ý |
| NhacCuaTui | `nhaccuatui/` | nhaccuatui.com | Âm thanh: nhạc tới 320 kbps, lời bài hát, bài gợi ý |
| Chế độ AI Google | `googleaimode/` | google.com | Dịch: Chế độ AI của Google Search, prompt sửa được |
| ChatGPT Web | `chatgptweb/` | chatgpt.com | Dịch: ChatGPT trên web, prompt sửa được |

Mỗi thư mục gồm `plugin.json`, `icon.png`, `src/` và file zip để cài (cùng nội dung).

## Tiện ích âm thanh

- **Zing MP3**: API `zingmp3.vn/api/v2` ký `sig` (HMAC-SHA512 theo đường dẫn + SHA256 tham số) bằng khoá lấy từ
  `main.min.js` của web. Zing đổi khoá ⇒ API báo sai chữ ký, tiện ích tự đọc lại khoá từ bundle (lưu `localStorage`).
  Cần cookie `zmp3_rqid` (tự lấy bằng một lần mở trang chủ). Chỉ nghe được 128 kbps (320 kbps là VIP); bài chỉ dành
  cho VIP bị ẩn khỏi danh sách. Nhiều bài chỉ nghe được bằng IP Việt Nam.
- **NhacCuaTui**: API `graph.nhaccuatui.com` (site mới); các API đọc không cần chữ ký `X-sign`. Ô cấu hình
  "Chất lượng nghe" chọn 320 hoặc 128 kbps. Lời có mốc giờ là file `.lrc` mã hoá RC4, khoá trả kèm API.
- Link phát hết hạn (Zing ~48 giờ, NCT ~7 ngày) nên `chap.js` không gọi mạng, `track.js` lấy link mới mỗi lần phát.
- Nhóm đầu của `suggests` ở chi tiết là thứ app phát tiếp khi hết bài / album (Tự phát bài gợi ý): bài lẻ ⇒ "Bài gợi
  ý", playlist ⇒ "Playlist liên quan".

## Tiện ích dịch

- **Chế độ AI Google** và **ChatGPT Web** là bộ dịch (loại `translate`): chọn ở popup dịch › BỘ DỊCH. Cả hai không
  cần key — script mở trang bằng trình duyệt ẩn của app (`Engine.newBrowser()`), gửi prompt rồi đọc câu trả lời từ DOM.
  Selector và nhịp chờ chép theo hợp đồng trang của app (`GoogleAIModePageContract`, `ChatGPTWebPageContract`); trang
  đổi giao diện thì sửa `src/page.js`.
- Cấu hình tiện ích: **Prompt dịch** (`{from}` / `{to}` = ngôn ngữ, `{text}` = chỗ đặt các dòng, bỏ trống thì nối cuối)
  và **Chờ tối đa** (giây). Luật định dạng luôn được thêm sau prompt: mỗi dòng gửi đi mang mã `[n]`, câu trả lời phải giữ
  đúng mã để ghép lại đúng từng dòng (`src/prompt.js`, giống nhau ở hai tiện ích). Dòng AI bỏ sót ⇒ dịch QT (đích tiếng Việt;
  đích khác giữ chữ gốc); bỏ sót quá 1/4 số dòng ⇒ báo lỗi để app lùi về QT cả lô.
- Nút **Mở trang đăng nhập** (`support_url`) mở trang trong trình duyệt của app, dùng chung cookie với trình duyệt ẩn:
  Google đòi xác minh không phải robot thì xác minh ở đó; ChatGPT chưa đăng nhập chỉ cho vài tin rồi mời đăng nhập (chưa đăng nhập thì
  chat tạm `?temporary-chat=true` chuyển sang trang đăng nhập ⇒ tiện ích tự dùng trang ẩn danh `chatgpt.com/`).
- Mỗi lô mở một trang mới (ChatGPT đã đăng nhập: chat tạm, không vào lịch sử). Chế độ AI của Google hay tóm tắt thay vì dịch đủ và
  có hạn mức số câu trả lời; chạy khi app ở nền có thể bị iOS tạm dừng trang.
