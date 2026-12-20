# 07. Xác thực, bảo mật và phân quyền

Tài liệu này mô tả cách project AI Stylist xử lý xác thực, phân quyền, rate limiting, khôi phục mật khẩu và các điểm bảo mật liên quan.

---

## 1. Mục tiêu bảo mật

Project là monolith Node.js/Express nên mục tiêu bảo mật tập trung vào các điểm thực tế:

- Không lưu mật khẩu dạng plain text.
- Không để frontend gọi trực tiếp API key bí mật.
- Tách quyền user và admin.
- Bảo vệ route cần đăng nhập bằng JWT.
- Hạn chế spam đăng nhập/đăng ký/quên mật khẩu.
- Không hiển thị OTP khôi phục mật khẩu ra frontend.
- Không để super admin tự bị khóa hoặc bị hạ quyền.
- Ghi log các hành động quản trị quan trọng.

---

## 2. JWT Authentication

### 2.1. Cách hoạt động

Sau khi đăng nhập thành công, backend trả về JWT. Frontend gửi token này trong header của các request cần xác thực.

Đăng nhập bằng Google cũng đi theo cơ chế này: Google chỉ dùng để xác minh danh tính ban đầu qua `credential`; sau khi backend xác minh thành công bằng `GOOGLE_CLIENT_ID`, hệ thống vẫn sinh JWT nội bộ và các API riêng tư vẫn dùng `Authorization: Bearer <jwt_token>`.

Middleware liên quan:

- `backend/middlewares/authMiddleware.js`

Route kiểm tra user hiện tại:

- `GET /api/auth/me`

Luồng:

1. User gửi email/mật khẩu.
2. Backend kiểm tra user tồn tại.
3. Backend so sánh mật khẩu bằng `bcrypt`.
4. Nếu hợp lệ và user không bị khóa, backend ký JWT.
5. Frontend lưu token.
6. Các request sau gửi token để backend xác định user.

### 2.2. Các route được bảo vệ

Trong `server.js`, hầu hết route nghiệp vụ đều yêu cầu đăng nhập:

- Upload.
- Wardrobe.
- Recommendation.
- Profile.
- Weather.
- Wear logs.
- Wishlist.
- Lookbook.
- Insights.
- Try-on.
- Packing.
- Cleanup.
- Color harmony.

Các route không cần đăng nhập:

- Auth register/login/forgot/reset.
- Health check.
- Static uploads.

---

## 3. Mật khẩu

### 3.1. Hash mật khẩu

Mật khẩu được hash bằng `bcrypt` trước khi lưu.

Lý do:

- Nếu database bị lộ, mật khẩu thật không bị lộ trực tiếp.
- Đây là yêu cầu bảo mật cơ bản của hệ thống tài khoản.

### 3.2. Đổi mật khẩu

Người dùng có thể tự đổi mật khẩu của mình.

Route chính:

- `PUT /api/auth/change-password`

Admin có thể hỗ trợ đổi mật khẩu cho user khác qua trang quản trị.

Route chính:

- `PUT /api/admin/users/:id/password`

Lưu ý:

- Admin chỉ nên đổi mật khẩu khi có lý do hỗ trợ.
- Hành động này nên được ghi audit log.

---

## 4. Quên mật khẩu

### 4.1. Luồng hiện tại

Người dùng bấm quên mật khẩu, nhập email. Backend tạo mã OTP/token, gửi qua email bằng SMTP.

Route chính:

- `POST /api/auth/forgot-password`
- `POST /api/auth/reset-password`

Dữ liệu trong `User`:

- `resetPasswordToken`
- `resetPasswordExpires`

### 4.2. Vì sao không hiển thị OTP ở frontend

Không nên trả OTP về frontend vì:

- Ai cũng có thể lấy mã mà không cần truy cập email.
- Mất ý nghĩa xác minh email thật.
- Khi giảng viên xem code sẽ thấy đây là lỗ hổng bảo mật.

Thiết kế đúng:

- Backend gửi OTP qua email.
- Frontend chỉ hiển thị form nhập mã.
- Backend kiểm tra mã và thời gian hết hạn.
- Nếu hợp lệ mới cho đặt mật khẩu mới.

### 4.3. Email thật và email giả

Hệ thống hiện không bắt buộc xác minh email lúc đăng ký. Vì vậy:

- Email thật: có thể nhận OTP khi quên mật khẩu.
- Email giả: vẫn có thể đăng ký nếu không bị chặn, nhưng không thể nhận OTP để khôi phục.

Khuyến nghị khi demo:

- Dùng email thật để test quên mật khẩu.
- Giải thích rõ đây là lý do sản phẩm thực tế thường có xác minh email.

---

## 5. SMTP và Brevo

Backend gửi email qua Nodemailer.

File liên quan:

- `backend/services/mail.service.js`

Biến môi trường mẫu:

```env
SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_USER=your-smtp-user
SMTP_PASS=your-smtp-password
SMTP_FROM=no-reply@yourdomain.com
```

Lưu ý quan trọng:

- Không commit SMTP password thật.
- Không ghi secret thật vào tài liệu public.
- Nếu cần chia sẻ tài liệu báo cáo, chỉ dùng placeholder.

---

## 6. Rate limiting

### 6.1. Mục tiêu

Rate limiting giúp hạn chế spam:

- Đăng nhập nhiều lần.
- Đăng ký liên tục.
- Gửi OTP quên mật khẩu liên tục.
- Reset mật khẩu brute force.

File liên quan:

- `backend/middlewares/rateLimiters.js`

### 6.2. Nguyên tắc

Rate limiting trong project ở mức cơ bản, đủ cho đồ án:

- Không quá phức tạp.
- Không cần Redis/BullMQ.
- Dùng middleware trong Express.
- Phù hợp monolith nhẹ.

Lưu ý:

- Nếu deploy nhiều instance backend, rate limit memory sẽ không đồng bộ giữa instance.
- Với project hiện tại chạy một backend monolith, cách này phù hợp.

---

## 7. Phân quyền user/admin

### 7.1. Role user

User thường có quyền:

- Quản lý tủ đồ cá nhân.
- Upload và phân tích quần áo.
- Tạo outfit.
- Lưu outfit.
- Ghi lịch mặc.
- Tạo wishlist.
- Tạo lookbook.
- Tạo kế hoạch outfit.
- Tạo packing list.
- Dùng thử đồ AI.
- Xem báo cáo và insight của chính mình.

User không có quyền:

- Xem danh sách user toàn hệ thống.
- Khóa user.
- Nâng/hạ quyền.
- Quản lý taxonomy hệ thống.
- Xem dashboard admin toàn cục.

### 7.2. Role admin

Admin có quyền:

- Xem dashboard quản trị.
- Xem thống kê tổng quan hệ thống.
- Quản lý user.
- Khóa/mở khóa user thường.
- Nâng user thường lên admin nếu được phép.
- Đổi mật khẩu hỗ trợ user.
- Quản lý taxonomy.
- Xem audit logs.

Route admin:

- `/api/admin/*`

Middleware:

- `requireAuth`
- `requireAdmin`

### 7.3. Super admin

Super admin là admin cố định, thường dựa vào email cấu hình bằng biến môi trường `ADMIN_EMAIL`.

Nguyên tắc:

- Super admin không tự khóa chính mình.
- Super admin không bị hạ xuống user.
- Trên giao diện admin nên hiện trạng thái cố định.
- Super admin vẫn có thể tự đổi mật khẩu.

Lý do:

- Tránh mất tài khoản quản trị cao nhất.
- Phù hợp yêu cầu demo và vận hành.

---

## 8. Audit Log

### 8.1. Mục đích

Audit log ghi lại các hành động quản trị quan trọng.

Model:

- `AuditLog`

Các trường chính:

- `actorId`
- `actorRole`
- `action`
- `targetType`
- `targetId`
- `metadata`
- `createdAt`

### 8.2. Hành động nên ghi log

- Khóa/mở khóa user.
- Đổi role user.
- Đổi mật khẩu user.
- Tạo/sửa taxonomy.
- Các hành động admin nhạy cảm khác.

Ý nghĩa:

- Tăng độ chuyên nghiệp của project.
- Admin dashboard có tính hệ thống hơn.
- Dễ giải thích trong báo cáo đồ án.

---

## 9. Upload file và ảnh

### 9.1. Upload ảnh

Backend dùng upload middleware để nhận ảnh từ frontend.

Rủi ro cần kiểm soát:

- File quá lớn.
- File không phải ảnh.
- Định dạng ảnh provider không hỗ trợ.
- Ảnh lỗi hoặc không đọc được.

### 9.2. Chuyển định dạng

Một số provider chỉ nhận JPEG. Vì vậy backend có xử lý chuyển ảnh qua `sharp` trong một số luồng try-on/provider.

Ví dụ vấn đề từng gặp:

- Provider không nhận PNG ở response format.
- Provider không ghi được RGBA thành JPEG nếu chưa bỏ alpha.
- AVIF/WebP cần chuyển định dạng trước khi gửi một số provider.

Nguyên tắc:

- Frontend có thể cho upload nhiều định dạng ảnh phổ biến.
- Backend nên chuẩn hóa trước khi gửi provider ngoài.

---

## 10. Secret và biến môi trường

Các secret không được hard-code trong code hoặc docs.

Nhóm secret:

- MongoDB URI.
- JWT secret.
- Groq API keys.
- OpenWeather keys.
- SMTP password.
- Hugging Face token.
- Mirrago credentials.
- LightX API key.
- Replicate token.
- Gemini API keys.
- FAL key.

File `.env` không nên commit.

Tài liệu chỉ ghi placeholder.

---

## 11. Các giới hạn bảo mật hiện tại

Project hiện đủ cho đồ án và demo, nhưng nếu đưa production thật nên bổ sung:

- Email verification khi đăng ký.
- CSRF nếu dùng cookie thay vì bearer token.
- Refresh token flow.
- Rate limit lưu Redis nếu scale nhiều instance.
- Xác thực hai lớp cho admin.
- Logging lỗi tập trung.
- Kiểm duyệt file upload chặt hơn.
- Chính sách xóa tài khoản và dữ liệu cá nhân.
