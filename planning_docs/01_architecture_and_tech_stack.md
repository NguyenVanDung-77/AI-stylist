# 1. Kiến Trúc Hệ Thống & Tech Stack
**Dự án:** Smart Fashion Wardrobe & AI Styling Assistant  
**Định hướng mới nhất:** đồ án web 8 tín chỉ, nhiều chức năng nghiệp vụ nhưng vẫn giữ kiến trúc nhẹ.

---

## 1.1 Mục Tiêu Kiến Trúc

Hệ thống không đi theo microservice nặng, không bắt buộc AI local, không dùng queue/vector search trong MVP. Trọng tâm là xây một web app có nghiệp vụ đủ sâu:

- Quản lý tài khoản, phân quyền `admin` và `user`.
- Quản lý tủ đồ cá nhân.
- Gợi ý outfit bằng rule-based scoring kết hợp Groq API tùy chọn.
- Chấm phối màu, dọn tủ, thống kê, lịch sử mặc đồ.
- Admin quản lý danh mục, rule phối đồ, user, feedback và dashboard hệ thống.

Kiến trúc phù hợp: **React + Express monolith + MongoDB + local uploads + Groq optional**.

---

## 1.2 Sơ Đồ Kiến Trúc

```mermaid
graph TD
    UI[React + Vite Frontend] -->|REST API + JWT| API[Express Backend Monolith]
    API --> Auth[Auth + Role Middleware]
    API --> UserApp[User Modules]
    API --> AdminApp[Admin Modules]
    API --> Upload[Upload + Local File Storage]
    API --> RuleEngine[Rule-based Styling Engine]
    API --> DB[(MongoDB)]
    API --> Files[backend/uploads]
    RuleEngine -->|Optional explanation| Groq[Groq API]

    UserApp --> Wardrobe[Wardrobe CRUD]
    UserApp --> Outfit[Outfit Recommendation]
    UserApp --> WearLog[Wear Logs]
    UserApp --> Profile[Style + Body Profile]

    AdminApp --> Taxonomy[Taxonomy Management]
    AdminApp --> StyleRules[Style Rules Management]
    AdminApp --> SystemStats[System Dashboard]
```

---

## 1.3 Role Trong Hệ Thống

### User
Người dùng cuối, thao tác trên dữ liệu cá nhân:

- Đăng ký, đăng nhập, đổi mật khẩu, quên mật khẩu.
- Onboarding và cập nhật profile.
- Quản lý tủ đồ.
- Upload ảnh quần áo.
- Sửa metadata món đồ.
- Đánh dấu món đồ/outfit yêu thích.
- Tạo gợi ý outfit.
- Chấm phối màu.
- Dọn tủ đồ.
- Đánh dấu đã mặc.
- Xem lịch sử mặc đồ và thống kê cá nhân.
- Gửi feedback cho gợi ý outfit.

### Admin
Người quản trị hệ thống, không cần can thiệp sâu vào ảnh riêng tư của user:

- Xem dashboard tổng quan hệ thống.
- Quản lý user: xem danh sách, khóa/mở tài khoản, đổi role.
- Quản lý danh mục: category, style, occasion, color family, season, fit, pattern.
- Quản lý rule phối đồ.
- Xem feedback người dùng.
- Xem thống kê upload, outfit, lượt dùng Groq.
- Cấu hình hệ thống: giới hạn upload, bật/tắt Groq, ngôn ngữ mặc định.
- Xem audit log thao tác quan trọng.

---

## 1.4 Tech Stack

### Frontend
- React + Vite.
- TailwindCSS.
- React Router.
- Axios.
- React Context cho auth và i18n.
- UI tập trung vào workspace gọn, cân đối laptop, không dùng landing hero quá lớn trong app sau đăng nhập.

### Backend
- Node.js + Express.
- MongoDB + Mongoose.
- JWT + bcrypt.
- Multer cho upload ảnh.
- Groq SDK cho phần giải thích outfit nếu có API key.
- Rule-based scoring cho logic cốt lõi, đảm bảo app vẫn chạy khi không có AI.

### Storage
- MVP: lưu ảnh local trong `backend/uploads`.
- Deploy thật: có thể đổi sang Cloudinary/S3 sau, nhưng không bắt buộc.

---

## 1.5 Luồng Chính

### Luồng User Upload Tủ Đồ
1. User chọn metadata cơ bản: category, style, occasion, color family, màu chính.
2. User upload tối đa 5 ảnh.
3. Backend kiểm tra JWT và trạng thái tài khoản.
4. Backend lưu file local.
5. Backend lưu item vào MongoDB.
6. Frontend hiển thị item trong wardrobe.

### Luồng Gợi Ý Outfit
1. User chọn occasion.
2. Backend lấy wardrobe, style profile, wear logs và rule phối đồ.
3. Rule engine tạo nhiều outfit candidate.
4. Backend chấm điểm theo màu, occasion, category coverage, lịch sử mặc, preference.
5. Nếu có Groq API key, backend gửi top candidate để viết giải thích tự nhiên hơn.
6. Nếu không có Groq, backend trả giải thích rule-based.
7. User lưu, favorite, đánh dấu đã mặc hoặc gửi feedback.

### Luồng Admin
1. Admin đăng nhập.
2. Middleware kiểm tra `role = admin`.
3. Admin quản lý danh mục/rule/user.
4. Hệ thống ghi audit log cho thao tác quan trọng.

---

## 1.6 Những Thứ Không Đưa Vào MVP

- AI local bằng Python.
- CLIP, ResNet, rembg, KMeans.
- Vector embedding và vector search.
- Redis, BullMQ, Socket.io realtime.
- Microservice nhiều process.
- Weather API bắt buộc.
- Cloudinary/S3 bắt buộc.

Lý do: các phần này làm app khó chạy, dễ lỗi demo, tăng chi phí vận hành nhưng chưa cần thiết cho mục tiêu đồ án hiện tại.

---

## 1.7 Hướng Mở Rộng Đúng

Ưu tiên mở rộng theo chiều sâu nghiệp vụ:

1. Phân quyền admin/user.
2. Style profile và body profile.
3. Wear logs và outfit planner.
4. Rule engine quản trị được từ admin.
5. Feedback loop cho recommendation.
6. Wardrobe audit report có lịch sử.
7. Dashboard thống kê user/admin.
8. Capsule wardrobe.

Thông điệp kiến trúc: **ít thành phần, nhiều nghiệp vụ hữu dụng, dữ liệu đủ sâu để đánh giá như một hệ thống thật**.
