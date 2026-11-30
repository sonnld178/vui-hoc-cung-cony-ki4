# Vui Học Cùng Cony – Kì 4 (Lịch Sử & Địa Lý Khối 4)

Trang web bài tập tương tác chuyển thể từ thiết kế Canva **"VUI HỌC CÙNG CONY – KÌ 4"**, sẵn sàng lấy link nộp lên LMS và tự động lưu bài làm của học sinh vào **Google Sheet**.

## 1. Link chạy miễn phí cho học sinh
- **GitHub Pages (miễn phí, HTTPS):** `https://sonnld178.github.io/vui-hoc-cung-cony-ki4/`
- Không dùng VPS hay tên miền riêng.
- Nếu muốn dùng tên miền miễn phí `*.pages.dev` của Cloudflare: vào **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**, chọn repo `vui-hoc-cung-cony-ki4` (nhánh `main`, thư mục gốc `/`, không cần build command).

## 2. Cách gắn Google Sheet lưu bài làm học sinh (3 phút)
1. Tạo 1 **Google Sheet** mới trên Google Drive (chia sẻ chế độ **Bất kỳ ai có đường liên kết đều xem được** nếu muốn mọi người xem bảng điểm public).
2. Trên thanh menu Google Sheet, vào **Tiện ích mở rộng (Extensions) → Apps Script**.
3. Xóa hết nội dung cũ, dán toàn bộ code trong file `google-apps-script.js` vào rồi bấm **Lưu**.
4. Bấm **Triển khai (Deploy) → Tùy chọn triển khai mới (New deployment)**:
   - Chọn loại: **Ứng dụng web (Web app)**
   - **Thực thi với tư cách (Execute as):** `Tôi (Me)`
   - **Ai có quyền truy cập (Who has access):** `Bất kỳ ai (Anyone)`
5. Bấm **Triển khai**, cấp quyền cho script, rồi copy đường link có đuôi `/exec`.
6. Mở `config.js`, dán link đó vào `SHEET_WEBAPP_URL: "https://script.google.com/macros/s/.../exec"` và `git push` (hoặc thử ngay bằng cách nối `?sheet=<link_/exec>` vào cuối URL trang web).

## 3. Lưu ý nội dung Câu 2 (Slide 4)
Trong slide Canva gốc, câu hỏi là *"Vua Hùng đã chọn nơi nào để đóng đô?"* nhưng 3 đáp án trên slide là `Thăng Long`, `Cổ Loa`, `Hoa Lư` (chưa có `Phong Châu`). Phiên bản web tạm bổ sung thêm đáp án đúng lịch sử là **`Phong Châu`**; bạn có thể chỉnh lại danh sách đáp án trong `config.js` bất cứ lúc nào.
