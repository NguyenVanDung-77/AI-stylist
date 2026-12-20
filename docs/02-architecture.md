# 02. Kiến trúc hệ thống

## 1. Tổng quan kiến trúc

AI Stylist dùng kiến trúc **monolith fullstack** gồm hai ứng dụng chính:

- `frontend`: React/Vite, chịu trách nhiệm giao diện người dùng.
- `backend`: Node.js/Express, chịu trách nhiệm API, xác thực, xử lý nghiệp vụ, tích hợp AI/API ngoài và kết nối MongoDB.

Hai phần chạy độc lập trong môi trường phát triển:

- Frontend thường chạy ở `http://localhost:5173`.
- Backend thường chạy ở `http://localhost:5000`.

Frontend gọi backend qua REST API bằng Axios. Backend trả JSON hoặc URL ảnh đã upload. Ảnh được lưu trong thư mục upload/static và public qua route `/uploads`.

## 2. Sơ đồ luồng tổng quát

```text
Người dùng
   |
   v
React Frontend
   |
   | HTTP/JSON, multipart upload
   v
Express Backend
   |
   +--> MongoDB/Mongoose
   |
   +--> Groq API
   |
   +--> OpenWeatherMap API
   |
   +--> SMTP/Brevo
   |
   +--> Try-on providers
   |
   +--> Google Calendar deep link
```

## 3. Vì sao không dùng microservice

Ban đầu dự án có cân nhắc các thành phần nặng như Redis, BullMQ, Socket.io, vector embedding, AI local. Tuy nhiên với mục tiêu MVP và đồ án tốt nghiệp, các thành phần này không cần thiết.

Kiến trúc hiện tại chọn monolith vì:

- Dễ chạy trên laptop.
- Dễ kiểm soát lỗi khi demo.
- Không cần quản lý nhiều process/service.
- Phù hợp với hệ thống một nhóm nhỏ hoặc một sinh viên phát triển.
- Dễ viết tài liệu và giải thích.
- Có thể mở rộng nội bộ bằng controller/service/model mà chưa cần tách service vật lý.

Hệ thống vẫn có tổ chức code rõ ràng:

- Route chỉ định endpoint.
- Controller xử lý request/response.
- Service chứa logic dùng lại, AI, weather, rule, provider.
- Model định nghĩa dữ liệu.
- Middleware xử lý auth/rate limit.

## 4. Cấu trúc thư mục chính

```text
ai-styling-assistant/
  backend/
    server.js
    package.json
    src/
      config/
      controllers/
      middlewares/
      models/
      routes/
      services/
    uploads/

  frontend/
    package.json
    src/
      App.jsx
      main.jsx
      components/
      context/
      i18n/
      pages/
      utils/

  docs/
    README.md
    01-project-overview.md
    ...

  planning_docs/
```

## 5. Backend

### 5.1 Entry point

Backend khởi động từ `backend/server.js`. File này cấu hình:

- `dotenv` để đọc biến môi trường.
- `express.json` cho JSON body.
- `cors` cho frontend gọi API.
- Kết nối MongoDB.
- Static serving cho `/uploads`.
- Mount các route module.
- Health check tại `/health`.

Các route chính được mount như sau:

```text
/api/auth
/api/wardrobe
/api/recommendation
/api/color
/api/cleanup
/api/profile
/api/wear-logs
/api/wishlist
/api/lookbook
/api/insights
/api/weather
/api/try-on
/api/packing
/api/admin
/api/upload
```

Các route ngoài `/api/auth` đều yêu cầu đăng nhập bằng middleware `requireAuth`. Riêng `/api/admin` yêu cầu thêm `requireAdmin`.

### 5.2 Middleware

Backend có các middleware chính:

- `authMiddleware`: xác thực JWT, gắn user vào request, kiểm tra role/admin.
- `rateLimiters`: giới hạn số lần gọi một số API nhạy cảm như đăng nhập, đăng ký, quên mật khẩu.
- `multer`: nhận file upload.

### 5.3 Controller

Controller là nơi xử lý request cụ thể. Ví dụ:

- `auth.controller.js`: đăng ký, đăng nhập, quên mật khẩu, reset password.
- `wardrobe.controller.js`: tủ đồ, phân trang, analytics, report.
- `recommendation.controller.js`: gợi ý outfit, lưu outfit, kế hoạch outfit.
- `packing.controller.js`: tạo packing list.
- `cleanup.controller.js`: dọn tủ rule/AI.
- `tryon.controller.js`: thử đồ AI.
- `admin.controller.js`: dashboard admin, user, taxonomy và trạng thái dịch vụ.

### 5.4 Service

Service chứa logic nghiệp vụ dùng lại:

- `groqClient.js`: gọi Groq và xoay vòng key.
- `weatherClient.js`: gọi OpenWeather, chuẩn hóa dữ liệu thời tiết.
- `fengShui.service.js`: tính mệnh, màu ngũ hành, ngày âm/can chi.
- `tryOnProvider.js`: adapter thử đồ AI.
- `mail.service.js`: gửi email OTP.
- `colorTheory.js`: chấm điểm phối màu.
- `personalization.service.js`: tổng hợp feedback, rating lịch mặc, item yêu thích và StyleProfile thành điều chỉnh scoring có giới hạn.
- `imageHash.service.js`: tạo dHash ảnh local và tính khoảng cách Hamming cho cảnh báo ảnh gần trùng.
- `serviceStatus.service.js`: kiểm tra an toàn runtime/configuration của các dịch vụ phụ thuộc, cache kết quả 45 giây.

### 5.5 Model

Model Mongoose đại diện cho collection MongoDB:

- `User`
- `WardrobeItem`
- `RecommendationFeedback`
- `Outfit`
- `OutfitPlan`
- `WearLog`
- `WishlistItem`
- `LookbookCollection`
- `StyleProfile`
- `BodyProfile`
- `Taxonomy`
- `TryOnSession`
- `AuditLog`

Chi tiết từng model nằm trong `03-database-design.md`.

## 6. Frontend

Frontend dùng React với routing trong `frontend/src/App.jsx`.

Các route chính:

```text
/
/login
/onboarding
/profile
/dashboard
/wardrobe
/add-item
/recommendation
/outfit-plans
/packing-list
/wear-history
/wishlist
/lookbook
/wardrobe-report
/insights
/outfit-history
/try-on
/color-harmony
/cleanup
/admin
```

### 6.1 Context

Frontend có các context chính:

- `AuthContext`: lưu user, token, trạng thái đăng nhập, login/logout/me.
- `WeatherContext`: lưu thời tiết hiện tại, địa điểm, theme thời tiết, dropdown chọn thành phố.
- `I18nContext`: ngôn ngữ giao diện. Hiện dự án tập trung tiếng Việt, vẫn còn cấu trúc i18n để mở rộng.

### 6.2 API client

`frontend/src/api/client.js` cấu hình Axios:

- Base URL backend.
- Gắn token vào header.
- Xử lý lỗi auth cơ bản.

### 6.3 Component dùng lại

- `Navbar`: sidebar/nav chính.
- `FloatingAddButton`: nút nổi thêm đồ.
- `UploadBox`: upload ảnh.
- `Recommendation.jsx`: page gợi ý outfit, gồm form ngữ cảnh, kết quả, giải thích và hành động lưu/mặc hôm nay.

### 6.4 Utils

- `metadataLabels.js`: chuyển metadata/mã nội bộ sang nhãn tiếng Việt có dấu.
- Các file i18n chứa label giao diện.

## 7. Luồng upload và phân tích quần áo

```text
User chọn tối đa 3 ảnh
   |
   v
Frontend gửi multipart tới /api/upload/analyze hoặc /api/upload
   |
   v
Backend lưu ảnh tạm/chuẩn hóa file
   |
   v
Groq phân tích ảnh nếu có key/quota
   |
   v
Backend trả metadata nháp
   |
   v
Frontend hiển thị form chỉnh metadata
   |
   v
User bấm lưu
   |
   v
WardrobeItem được tạo trong MongoDB
```

Điểm quan trọng: AI chỉ điền nháp. Người dùng luôn có quyền chỉnh dropdown/trường nhập trước khi lưu để tránh metadata sai.

## 8. Luồng gợi ý outfit

```text
User chọn dịp hoặc nhập ngữ cảnh
   |
   v
Frontend gửi request /api/recommendation/generate
   |
   v
Backend lấy tủ đồ + profile + weather + wear logs
   |
   v
Rule engine lọc/penalty món không hợp
   |
   v
Scoring chọn outfit tốt nhất
   |
   v
Groq viết giải thích nếu hoạt động
   |
   v
Frontend hiển thị outfit + điểm + lý do
```

Nếu AI lỗi hoặc thiếu key, hệ thống vẫn trả kết quả bằng rule/scoring để không làm đứt luồng demo.

## 9. Luồng kế hoạch outfit

```text
User chọn ngày giờ tương lai + dịp
   |
   v
Backend lấy forecast gần thời điểm đó
   |
   v
Backend tạo outfit snapshot
   |
   v
Lưu OutfitPlan
   |
   v
Frontend hiển thị countdown + outfit + lý do
   |
   v
User có thể mở Google Calendar deep link
```

Hệ thống không dùng Google Calendar API. Nút Google Calendar chỉ tạo URL với tiêu đề/thời gian/mô tả để người dùng tự xác nhận trong Calendar.

## 10. Luồng packing list

```text
User nhập điểm đến + số ngày + ngày bắt đầu + loại chuyến đi
   |
   v
Backend lấy forecast theo điểm đến
   |
   v
Backend chọn outfit theo từng ngày
   |
   v
Backend gom checklist vali, giảm trùng món
   |
   v
Frontend hiển thị outfit theo ngày + checklist + mẹo
```

## 11. Luồng thử đồ AI

```text
User upload ảnh người
   |
   v
Chọn tối đa 1 món phần trên và 1 quần
   |
   v
Backend sắp xếp đúng loại: upper trước, lower sau
   |
   v
Provider chain thử tạo ảnh
   |
   v
Nếu provider lỗi, fallback demo
   |
   v
Lưu TryOnSession
```

Hệ thống không đảm bảo mọi provider miễn phí luôn hoạt động vì các provider có quota, queue, lỗi GPU hoặc yêu cầu billing.

## 12. Nguyên tắc mở rộng

Khi thêm chức năng mới, nên giữ nguyên cấu trúc:

- Thêm model nếu có dữ liệu mới.
- Thêm service nếu có logic dùng lại hoặc gọi API ngoài.
- Thêm controller cho nghiệp vụ.
- Thêm route mount trong `server.js`.
- Thêm page/component frontend.
- Cập nhật docs/API/database tương ứng.

Không nên nhồi toàn bộ logic vào route hoặc page vì sẽ khó bảo trì.
