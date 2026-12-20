# 2. Kế Hoạch Tính Năng
**Dự án:** Smart Fashion Wardrobe & AI Styling Assistant  
**Phạm vi:** web app đồ án 8 tín chỉ, có phân quyền, nghiệp vụ tủ đồ, recommendation, thống kê và quản trị hệ thống.

Ký hiệu:
- `[x]` Đã làm.
- `[~]` Đã làm một phần / cần hoàn thiện.
- `[ ]` Chưa làm.

---

## 2.1 Tổng Quan Role

### User
- Quản lý tài khoản cá nhân.
- Quản lý tủ đồ.
- Upload ảnh quần áo.
- Sửa metadata.
- Tạo outfit recommendation.
- Chấm phối màu.
- Dọn tủ đồ.
- Lưu outfit yêu thích.
- Đánh dấu đã mặc.
- Xem thống kê cá nhân.
- Gửi feedback cho outfit.

### Admin
- Quản lý user.
- Quản lý danh mục hệ thống.
- Quản lý rule phối đồ.
- Xem thống kê toàn hệ thống.
- Xem feedback người dùng.
- Quản lý cấu hình hệ thống.
- Xem audit log thao tác quan trọng.

---

## 2.2 Module Đã Có Trong MVP Hiện Tại

### Module 0: Internationalization
- `[x]` I18n context nhẹ ở frontend.
- `[x]` Language switcher trên Navbar.
- `[x]` Hỗ trợ Vietnamese và English.
- `[x]` Lưu language vào localStorage.
- `[x]` Dictionary và helper dịch option cố định.
- `[~]` Chuyển toàn bộ text UI sang translation key.

### Module 1: Authentication & Profile
- `[x]` Đăng ký.
- `[x]` Đăng nhập JWT.
- `[x]` Lưu token/user ở frontend.
- `[x]` Middleware bảo vệ API.
- `[x]` Onboarding giới tính và năm sinh.
- `[x]` Profile cho phép sửa thông tin cơ bản.
- `[x]` Đổi mật khẩu.
- `[x]` Quên/reset mật khẩu bản demo không cần email service.
- `[x]` Validate input chặt hơn ở backend.
- `[x]` Thêm `role`: `admin`, `user`.
- `[x]` Thêm `status`: `active`, `locked`.
- `[x]` Middleware `requireAdmin`.

### Module 2: Wardrobe Management
- `[x]` Upload nhiều ảnh bằng Multer.
- `[x]` Lưu ảnh local.
- `[x]` Lưu item vào MongoDB.
- `[x]` User chọn metadata lúc upload: category, style, occasion, nhóm màu, màu chính.
- `[x]` Hiển thị lưới tủ đồ.
- `[x]` Xem chi tiết item.
- `[x]` Xóa item.
- `[x]` Xóa file vật lý khi xóa item.
- `[x]` Sửa metadata sau khi upload.
- `[x]` Đánh dấu item yêu thích.
- `[x]` Filter theo category/style/occasion/màu.
- `[x]` Filter riêng item yêu thích.
- `[~]` UI tủ đồ cần tiếp tục làm cân đối, đẹp và nhất quán hơn.
- `[ ]` Metadata quality score cho từng item.
- `[ ]` Bulk edit metadata.

### Module 3: Outfit Recommendation
- `[x]` Chọn hoàn cảnh mặc đồ.
- `[x]` Backend lấy wardrobe context.
- `[x]` Có fallback rule-based nếu thiếu Groq key hoặc Groq lỗi.
- `[x]` Gọi Groq nếu có API key để viết giải thích tự nhiên hơn.
- `[x]` Trả về top, bottom, shoes nếu có.
- `[x]` Thêm score màu sắc/occasion nội bộ.
- `[x]` Ưu tiên món lâu chưa mặc.
- `[x]` Lưu outfit yêu thích/history.
- `[x]` Đánh dấu ngày đã mặc.
- `[~]` UI recommendation cần đồng bộ lại với design system mới.
- `[ ]` Mở rộng outfit có `outerwear` và `accessories`.
- `[ ]` Cá nhân hóa theo style profile và feedback.

### Module 4: Color Harmony
- `[x]` Chọn 2 món đồ trong tủ đồ.
- `[x]` Lấy màu HEX chính của từng món.
- `[x]` Chấm điểm hài hòa màu bằng color theory nội bộ.
- `[x]` Gợi ý cách cân bằng outfit không cần AI local.
- `[~]` UI cần cân đối hơn cho màn laptop.

### Module 5: Wardrobe Cleanup
- `[x]` Phát hiện item thiếu metadata.
- `[x]` Gợi ý món lâu chưa mặc.
- `[x]` Nhóm item tương tự bằng category/style/color family, không dùng vector search.
- `[x]` Phát hiện khoảng trống cơ bản trong tủ đồ.
- `[x]` Trang UI riêng để xem điểm gọn gàng và danh sách việc cần làm.
- `[ ]` Lưu lịch sử audit report.
- `[ ]` So sánh tiến bộ qua từng lần dọn tủ.

### Module 6: Wardrobe Analytics
- `[x]` Tổng số món đồ.
- `[x]` Thống kê category.
- `[x]` Thống kê style.
- `[x]` Thống kê màu.
- `[x]` Gợi ý bổ sung đồ basic theo rule đơn giản.
- `[ ]` Biểu đồ lịch sử mặc đồ.
- `[ ]` Thống kê tỷ lệ đồ yêu thích.
- `[ ]` Thống kê món lâu chưa mặc.
- `[ ]` Metadata health score.

---

## 2.3 Module Cần Bổ Sung Để Đúng Quy Mô Đồ Án

### Module 7: Role-Based Access Control
- `[x]` Thêm role vào user model.
- `[x]` Thêm trạng thái tài khoản `active/locked`.
- `[x]` Middleware `requireAuth`.
- `[x]` Middleware `requireAdmin`.
- `[x]` Chặn user bị khóa đăng nhập hoặc gọi API.
- `[x]` Route admin chỉ admin được truy cập.
- `[x]` UI điều hướng khác nhau theo role.

### Module 8: Admin Dashboard
- `[x]` Xem tổng số user.
- `[x]` Xem tổng số wardrobe items.
- `[x]` Xem tổng số outfits đã tạo.
- `[~]` Xem số lượt upload.
- `[ ]` Xem số lượt dùng Groq/fallback.
- `[ ]` Xem user mới theo thời gian.
- `[x]` Xem top category/style/occasion phổ biến toàn hệ thống.

### Module 9: Admin User Management
- `[x]` Xem danh sách user.
- `[x]` Tìm kiếm user theo tên/email.
- `[x]` Lọc theo role/status.
- `[x]` Khóa/mở tài khoản.
- `[x]` Đổi role user/admin.
- `[ ]` Xem thống kê cơ bản của từng user.
- `[x]` Ghi audit log khi admin đổi role hoặc khóa tài khoản.

### Module 10: Taxonomy Management
Admin quản lý danh mục thay vì hard-code toàn bộ trong frontend.

- `[~]` CRUD category.
- `[~]` CRUD style.
- `[~]` CRUD occasion.
- `[~]` CRUD color family.
- `[~]` CRUD season.
- `[~]` CRUD fit.
- `[~]` CRUD pattern.
- `[x]` Hỗ trợ label đa ngôn ngữ `vi/en`.
- `[ ]` Chỉ cho xóa danh mục khi không còn item đang dùng hoặc dùng soft delete.

### Module 11: Style Rule Management
Rule engine là điểm mạnh của app nhẹ: có giải thích, dễ demo, không phụ thuộc model nặng.

- `[ ]` Admin tạo/sửa/xóa rule phối đồ.
- `[ ]` Rule theo màu sắc.
- `[ ]` Rule theo category.
- `[ ]` Rule theo occasion.
- `[ ]` Rule theo season.
- `[ ]` Rule theo style.
- `[ ]` Mỗi rule có weight/score.
- `[ ]` Mỗi rule có explanation `vi/en`.
- `[ ]` Recommendation dùng rule từ database.

### Module 12: Style Profile
- `[x]` User chọn style yêu thích.
- `[x]` User chọn màu yêu thích.
- `[ ]` User chọn màu muốn tránh.
- `[x]` User chọn mức độ nổi bật: low/medium/high.
- `[x]` User chọn môi trường thường mặc: đi học, công sở, đi chơi, tiệc.
- `[ ]` Recommendation cộng/trừ điểm theo style profile.

### Module 13: Body Profile
- `[x]` Chiều cao.
- `[x]` Cân nặng.
- `[x]` Body shape tùy chọn.
- `[x]` Fit preference: slim, regular, relaxed, oversized.
- `[x]` Ghi chú cá nhân.
- `[ ]` Recommendation dùng body profile để gợi ý fit/form nhẹ.

### Module 14: Wear Logs
- `[~]` Đánh dấu item đã mặc.
- `[x]` Đánh dấu outfit đã mặc.
- `[x]` Lưu ngày mặc.
- `[x]` Lưu occasion.
- `[x]` Lưu rating sau khi mặc.
- `[x]` Lưu ghi chú.
- `[ ]` Dashboard thống kê món mặc nhiều/lâu chưa mặc.
- `[x]` Recommendation tránh lặp món vừa mặc.

### Module 15: Outfit Planner / Calendar
- `[ ]` User chọn ngày.
- `[ ]` Gán outfit cho ngày.
- `[ ]` Chọn occasion cho kế hoạch.
- `[ ]` Xem lịch outfit theo tuần/tháng.
- `[ ]` Chuyển outfit plan thành wear log sau khi đã mặc.

### Module 16: Recommendation Feedback
- `[ ]` User like/dislike outfit.
- `[ ]` User chấm điểm 1-5 sao.
- `[ ]` User chọn lý do: màu không hợp, style không thích, thiếu món, quá formal...
- `[ ]` Backend lưu feedback.
- `[ ]` Admin xem feedback.
- `[ ]` Recommendation học nhẹ từ feedback bằng rule/scoring.

### Module 17: Wardrobe Audit Reports
- `[ ]` Lưu kết quả mỗi lần dọn tủ.
- `[ ]` Lưu số item thiếu metadata.
- `[ ]` Lưu số nhóm item tương tự.
- `[ ]` Lưu danh sách gap.
- `[ ]` Lưu cleanup score.
- `[ ]` User xem lịch sử audit.
- `[ ]` Dashboard hiển thị tiến bộ.

### Module 18: Capsule Wardrobe
- `[ ]` Chọn 10-15 món có khả năng phối nhiều nhất.
- `[ ]` Tính coverage theo category/style/color/occasion.
- `[ ]` Gợi ý capsule cho công sở, đi học, du lịch hoặc hằng ngày.
- `[ ]` Hiển thị số outfit có thể tạo từ capsule.

### Module 19: System Settings & Audit Log
- `[ ]` Admin bật/tắt Groq.
- `[ ]` Admin cấu hình giới hạn upload.
- `[ ]` Admin cấu hình ngôn ngữ mặc định.
- `[ ]` Ghi log thao tác admin quan trọng.
- `[ ]` Xem audit log.

---

## 2.4 Roadmap Ưu Tiên

### Phase 1: Nền Tảng Phân Quyền
- `[x]` Thêm role/status vào user.
- `[x]` Middleware `requireAdmin`.
- `[x]` Admin layout và admin dashboard cơ bản.
- `[x]` Admin quản lý user.

### Phase 2: Dữ Liệu Nghiệp Vụ
- `[~]` Taxonomy management.
- `[x]` Style profile.
- `[x]` Body profile.
- `[~]` Wear logs.

### Phase 3: Recommendation Chất Lượng Hơn
- `[ ]` Style rules trong database.
- `[ ]` Recommendation dùng rule từ database.
- `[ ]` Feedback outfit.
- `[ ]` Mở rộng outfit có outerwear/accessories.

### Phase 4: Báo Cáo & Trình Bày Đồ Án
- `[ ]` Wardrobe audit reports.
- `[ ]` User analytics nâng cao.
- `[ ]` Admin analytics.
- `[ ]` Outfit planner/calendar.
- `[ ]` Capsule wardrobe.

---

## 2.5 Nguyên Tắc Khi Phát Triển Tiếp

- Không thêm AI local nặng.
- Không tách microservice nếu chưa cần.
- Không để Groq là điều kiện bắt buộc để app chạy.
- Ưu tiên rule engine, feedback, thống kê và dữ liệu nghiệp vụ.
- UI sau đăng nhập phải là workspace gọn, cân đối laptop.
- Tất cả text người dùng nhìn thấy nên có tiếng Việt có dấu và hỗ trợ English.
