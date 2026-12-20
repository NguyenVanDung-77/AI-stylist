# Lộ Trình Đọc Code Theo Chức Năng

Tài liệu này là bản đồ để đọc code theo đúng luồng chạy của project AI Stylist. Mục tiêu không phải giải thích lại toàn bộ nghiệp vụ, mà là chỉ rõ nên mở file nào trước, file nào sau để tự dò được một chức năng từ giao diện người dùng đến backend và quay lại giao diện.

Khi đọc một chức năng bất kỳ, nên đi theo quy tắc chung:

1. Xác định route frontend trong `frontend/src/App.jsx`.
2. Mở page tương ứng trong `frontend/src/pages`.
3. Tìm state, form, nút bấm và hàm gọi API trong page đó.
4. Đối chiếu endpoint API với file mount route trong `backend/server.js`.
5. Mở file route trong `backend/src/routes`.
6. Đi tiếp sang controller trong `backend/src/controllers`.
7. Nếu controller gọi service, mở tiếp file trong `backend/src/services`.
8. Nếu controller đọc hoặc ghi dữ liệu, mở model trong `backend/src/models`.
9. Quay lại page frontend để xem response được set vào state và render ra UI như thế nào.

## 1. Các File Nền Tảng Nên Đọc Trước

Trước khi đi vào từng chức năng, nên đọc các file nền tảng này để hiểu cách app được khởi động, bảo vệ route và truyền dữ liệu chung.

### Frontend

1. `frontend/src/main.jsx`
   - Điểm vào của React.
   - Render ứng dụng chính vào DOM.

2. `frontend/src/App.jsx`
   - Khai báo toàn bộ route frontend.
   - Bọc app bằng `I18nProvider`, `AuthProvider`, `WeatherProvider`.
   - Dùng `AppShell` để hiển thị `Navbar`, `FloatingAddButton` và vùng nội dung chính.

3. `frontend/src/context/AuthContext.jsx`
   - Quản lý user hiện tại, token và trạng thái đăng nhập.
   - Gọi `GET /api/auth/me` để kiểm tra phiên đăng nhập.
   - Cung cấp hàm đăng xuất cho các page.

4. `frontend/src/i18n/I18nContext.jsx`
   - Quản lý ngôn ngữ hiển thị.
   - Project hiện đang ưu tiên tiếng Việt.

5. `frontend/src/context/WeatherContext.jsx`
   - Gọi `GET /api/weather/current`.
   - Lưu thời tiết hiện tại để các trang dùng chung.
   - Thời tiết ảnh hưởng đến màu nền, gợi ý outfit, kế hoạch outfit và packing list.

6. `frontend/src/components/Navbar.jsx`
   - Sidebar điều hướng chính sau khi đăng nhập.
   - Hiển thị user, thời tiết, ngôn ngữ và các module.

7. `frontend/src/components/FloatingAddButton.jsx`
   - Nút nhanh để đi tới trang thêm đồ.

### Backend

1. `backend/server.js`
   - Điểm vào của Express server.
   - Kết nối database qua `connectDB()`.
   - Mount static file `/uploads`.
   - Mount toàn bộ route API.

2. `backend/src/config/db.js`
   - Kết nối MongoDB.

3. `backend/src/middlewares/authMiddleware.js`
   - `requireAuth`: kiểm tra JWT và gắn user vào request.
   - `requireAdmin`: chặn các API chỉ dành cho admin.

4. `backend/src/middlewares/rateLimiters.js`
   - Giới hạn đăng ký, đăng nhập và quên mật khẩu.
   - Mục tiêu là bảo vệ cơ bản, không làm kiến trúc nặng.

5. `backend/src/models`
   - Chứa các schema MongoDB chính như `User`, `WardrobeItem`, `Outfit`, `WearLog`, `WishlistItem`, `LookbookCollection`, `OutfitPlan`.

## 2. Xác Thực, Tài Khoản Và Hồ Sơ Người Dùng

Tài liệu chi tiết: `docs/features/01-xac-thuc-tai-khoan-ho-so.md`

### Đăng ký

1. Frontend route: `frontend/src/App.jsx`
   - Route `/login` render `Login`.

2. Page xử lý form: `frontend/src/pages/Login.jsx`
   - Tab đăng ký nằm trong cùng page login.
   - Khi submit, frontend gọi `POST /api/auth/register`.

3. Backend mount: `backend/server.js`
   - `/api/auth` được mount tới `authRoutes`.

4. Route backend: `backend/src/routes/auth.routes.js`
   - `POST /register`
   - Dùng `registerLimiter`.
   - Gọi `authController.register`.

5. Controller: `backend/src/controllers/auth.controller.js`
   - Kiểm tra dữ liệu đăng ký.
   - Tạo user.
   - Hash mật khẩu.
   - Trả token và thông tin user.

6. Model liên quan:
   - `backend/src/models/User.js`

7. Quay lại frontend:
   - `Login.jsx` nhận response.
   - Lưu token.
   - Cập nhật auth state qua `AuthContext`.
   - Điều hướng user vào app.

### Đăng nhập

1. `frontend/src/pages/Login.jsx`
   - Form đăng nhập gọi `POST /api/auth/login`.

2. `backend/src/routes/auth.routes.js`
   - `POST /login`
   - Dùng `loginLimiter`.
   - Gọi `authController.login`.

3. `backend/src/controllers/auth.controller.js`
   - Tìm user theo email.
   - So sánh mật khẩu.
   - Kiểm tra trạng thái tài khoản.
   - Trả token và user.

4. `frontend/src/context/AuthContext.jsx`
   - Sau khi token có trong local storage, các API sau sẽ gửi `Authorization: Bearer <token>`.

### Kiểm tra phiên đăng nhập

1. `frontend/src/context/AuthContext.jsx`
   - Khi app khởi động, gọi `GET /api/auth/me`.

2. `backend/src/routes/auth.routes.js`
   - `GET /me`
   - Dùng `requireAuth`.
   - Gọi `authController.getMe`.

3. `backend/src/middlewares/authMiddleware.js`
   - Giải mã token.
   - Tìm user.
   - Gắn user vào `req.user`.

4. `backend/src/controllers/auth.controller.js`
   - Trả user hiện tại.

### Quên mật khẩu và đặt lại mật khẩu

1. `frontend/src/pages/Login.jsx`
   - Tab quên mật khẩu gọi `POST /api/auth/forgot-password`.
   - Tab nhập mã gọi `POST /api/auth/reset-password`.

2. `backend/src/routes/auth.routes.js`
   - `POST /forgot-password`
   - `POST /reset-password`
   - Cả hai dùng `passwordResetLimiter`.

3. `backend/src/controllers/auth.controller.js`
   - Sinh mã OTP.
   - Lưu mã hoặc hash mã vào user.
   - Kiểm tra mã khi reset.
   - Đổi mật khẩu mới nếu mã hợp lệ.

4. `backend/src/services/mail.service.js`
   - Gửi email qua SMTP Brevo.

5. `backend/src/models/User.js`
   - Lưu thông tin reset password liên quan đến tài khoản.

### Hồ sơ cá nhân, phong cách và vóc dáng

1. Frontend route: `/profile`
   - Khai báo trong `frontend/src/App.jsx`.

2. Page: `frontend/src/pages/Profile.jsx`
   - Gồm các tab cá nhân, phong cách, vóc dáng, bảo mật.

3. API liên quan:
   - `GET /api/profile`
   - `PUT /api/auth/profile`
   - `PUT /api/auth/change-password`
   - `PUT /api/profile/style`
   - `PUT /api/profile/body`

4. Backend mount:
   - `/api/profile` trong `backend/server.js` dùng `profile.routes.js`.
   - `/api/auth` trong `backend/server.js` dùng `auth.routes.js`.

5. Route:
   - `backend/src/routes/profile.routes.js`
   - `backend/src/routes/auth.routes.js`

6. Controller:
   - `backend/src/controllers/profile.controller.js`
   - `backend/src/controllers/auth.controller.js`

7. Model:
   - `backend/src/models/User.js`
   - `backend/src/models/StyleProfile.js`
   - `backend/src/models/BodyProfile.js`

## 3. Upload Và Phân Tích Quần Áo

Tài liệu chi tiết: `docs/features/02-upload-va-phan-tich-quan-ao.md`

### Luồng chọn ảnh và AI phân tích nháp

1. Frontend route: `/add-item`
   - Khai báo trong `frontend/src/App.jsx`.

2. Page chính:
   - `frontend/src/pages/AddItem.jsx`

3. Component upload:
   - `frontend/src/components/UploadBox.jsx`

4. API phân tích:
   - `POST /api/upload/analyze`
   - Gửi một ảnh qua multipart form data.

5. Backend mount:
   - `backend/server.js`
   - `/api` được mount với `uploadRoutes` và `requireAuth`.

6. Route:
   - `backend/src/routes/upload.routes.js`
   - `POST /upload/analyze`
   - Dùng middleware upload một file `analyzeUpload.single('image')`.
   - Gọi `analyzeUploadImage`.

7. Controller:
   - `backend/src/controllers/upload.controller.js`
   - Nhận file.
   - Gọi AI phân tích nếu cấu hình provider sẵn sàng.
   - Chuẩn hóa metadata trả về.
   - Nếu AI không phân tích được thì trả metadata mặc định để user tự chỉnh.

8. Service liên quan:
   - `backend/src/services/groqClient.js`
   - Dùng cho phân tích ảnh bằng Groq khi có key.

9. Quay lại frontend:
   - `UploadBox.jsx` nhận metadata nháp.
   - Render các dropdown để user sửa lại loại đồ, phong cách, dịp, màu, mùa, form, chất liệu.

### Luồng lưu tối đa 3 ảnh vào tủ đồ

1. `frontend/src/components/UploadBox.jsx`
   - Sau khi user duyệt metadata, gọi `POST /api/upload`.
   - Gửi tối đa 3 ảnh và metadata tương ứng.

2. `backend/src/routes/upload.routes.js`
   - `POST /upload`
   - Dùng `upload.array('images', 3)`.
   - Gọi `uploadImages`.

3. `backend/src/controllers/upload.controller.js`
   - Lưu file vào thư mục upload.
   - Tạo bản ghi đồ trong database.
   - Trả danh sách item đã tạo.

4. Model:
   - `backend/src/models/WardrobeItem.js`

5. Sau khi lưu:
   - Frontend có thể điều hướng hoặc refresh dữ liệu tủ đồ.
   - Ảnh được truy cập qua static path `/uploads`.

## 4. Quản Lý Tủ Đồ

Tài liệu chi tiết: `docs/features/03-quan-ly-tu-do.md`

1. Frontend route: `/wardrobe`
   - Khai báo trong `frontend/src/App.jsx`.

2. Page:
   - `frontend/src/pages/Wardrobe.jsx`

3. API frontend gọi:
   - `GET /api/wardrobe`
   - `PUT /api/wardrobe/:id`
   - `DELETE /api/wardrobe/:id`
   - `PUT /api/wardrobe/:id/favorite`

4. Backend mount:
   - `backend/server.js`
   - `/api/wardrobe` dùng `wardrobe.routes.js`.

5. Route:
   - `backend/src/routes/wardrobe.routes.js`
   - `GET /`
   - `PUT /:id`
   - `DELETE /:id`
   - `PUT /:id/favorite`

6. Controller:
   - `backend/src/controllers/wardrobe.controller.js`
   - `listWardrobe`
   - `updateWardrobeItem`
   - `deleteWardrobeItem`
   - `toggleFavorite`

7. Model:
   - `backend/src/models/WardrobeItem.js`

8. Quay lại frontend:
   - `Wardrobe.jsx` set lại danh sách item.
   - Bộ lọc, phân trang và card tủ đồ được render từ state.

## 5. Stylist AI Gợi Ý Outfit

Tài liệu chi tiết: `docs/features/04-stylist-ai-goi-y-outfit.md`

1. Frontend route: `/recommendation`
   - Khai báo trong `frontend/src/App.jsx`.

2. Page:
   - `frontend/src/pages/Recommendation.jsx`

3. API chính:
   - `POST /api/recommendation/generate`
   - `POST /api/recommendation/feedback`
   - `POST /api/recommendation/save`
   - `POST /api/wear-logs`

4. Backend mount:
   - `/api/recommendation` dùng `recommendation.routes.js`.
   - `/api/wear-logs` dùng `wearlog.routes.js`.

5. Route:
   - `backend/src/routes/recommendation.routes.js`
   - `backend/src/routes/wearlog.routes.js`

6. Controller:
   - `backend/src/controllers/recommendation.controller.js`
   - `backend/src/controllers/wearlog.controller.js`

7. Service:
   - `backend/src/services/fengShui.service.js`
   - `backend/src/services/weatherClient.js`
   - `backend/src/services/groqClient.js`
   - `backend/src/services/personalization.service.js`

8. Model:
   - `backend/src/models/WardrobeItem.js`
   - `backend/src/models/Outfit.js`
   - `backend/src/models/User.js`
   - `backend/src/models/StyleProfile.js`
   - `backend/src/models/BodyProfile.js`
   - `backend/src/models/WearLog.js`
   - `backend/src/models/RecommendationFeedback.js`

9. Nên đọc theo thứ tự trong backend:
   - `recommendation.controller.generateRecommendation`
   - Các hàm tính điểm và rule engine trong `recommendation.controller.js`
   - Rule thời tiết, dịp mặc và ngữ cảnh cụ thể trong controller.
   - `personalization.service.js` để xem cách tổng hợp phản hồi và giới hạn điều chỉnh score.
   - Phần gọi Groq để viết giải thích nếu có key.

## 6. Lịch Sử Outfit

Tài liệu chi tiết: `docs/features/05-lich-su-outfit.md`

1. Frontend route: `/outfit-history`
   - Khai báo trong `frontend/src/App.jsx`.

2. Page:
   - `frontend/src/pages/OutfitHistory.jsx`

3. API:
   - `GET /api/recommendation/history`
   - `PUT /api/recommendation/history/:id/favorite`
   - `PUT /api/recommendation/history/:id/worn`
   - `DELETE /api/recommendation/history/:id`

4. Backend:
   - `backend/src/routes/recommendation.routes.js`
   - `backend/src/controllers/recommendation.controller.js`

5. Model:
   - `backend/src/models/Outfit.js`
   - Khi đánh dấu đã mặc, đọc thêm `backend/src/models/WearLog.js`.

6. Quay lại frontend:
   - `OutfitHistory.jsx` cập nhật danh sách outfit đã lưu, trạng thái yêu thích hoặc đã mặc.

## 7. Lịch Mặc Đồ

Tài liệu chi tiết: `docs/features/06-lich-mac-do.md`

1. Frontend route: `/wear-history`
   - Khai báo trong `frontend/src/App.jsx`.

2. Page:
   - `frontend/src/pages/WearHistory.jsx`

3. API:
   - `GET /api/wardrobe`
   - `GET /api/wear-logs`
   - `GET /api/wear-logs/stats`
   - `POST /api/wear-logs`
   - `DELETE /api/wear-logs/:id`

4. Backend:
   - `backend/src/routes/wearlog.routes.js`
   - `backend/src/controllers/wearlog.controller.js`
   - `backend/src/routes/wardrobe.routes.js`
   - `backend/src/controllers/wardrobe.controller.js`

5. Model:
   - `backend/src/models/WearLog.js`
   - `backend/src/models/WardrobeItem.js`

6. Ý nghĩa khi đọc code:
   - Chức năng này không chỉ là ghi chú lịch mặc.
   - Dữ liệu wear log còn được dùng để tính độ mới, món lâu chưa mặc và hỗ trợ dọn tủ.

## 8. Wishlist Và Gợi Ý Mua Đồ

Tài liệu chi tiết: `docs/features/07-wishlist-danh-sach-can-mua.md`

1. Frontend route: `/wishlist`
   - Khai báo trong `frontend/src/App.jsx`.

2. Page:
   - `frontend/src/pages/Wishlist.jsx`

3. API:
   - `GET /api/wishlist`
   - `GET /api/wishlist/suggestions`
   - `POST /api/wishlist`
   - `POST /api/wishlist/suggestions/import`
   - `PUT /api/wishlist/:id`
   - `DELETE /api/wishlist/:id`

4. Backend:
   - `backend/src/routes/wishlist.routes.js`
   - `backend/src/controllers/wishlist.controller.js`

5. Model:
   - `backend/src/models/WishlistItem.js`
   - `backend/src/models/WardrobeItem.js`

6. Service liên quan gián tiếp:
   - Logic khoảng trống tủ đồ có liên quan đến `wishlist.controller.js`, `wardrobe.controller.js` và báo cáo tủ đồ.

## 9. Tủ Đồ Theo Mùa

Tài liệu chi tiết: `docs/features/08-tu-do-theo-mua.md`

Chức năng này không có một page riêng. Nó là metadata dùng xuyên suốt nhiều module.

1. Điểm nhập dữ liệu mùa:
   - `frontend/src/components/UploadBox.jsx`
   - `frontend/src/pages/Wardrobe.jsx`

2. Backend lưu metadata:
   - `backend/src/controllers/upload.controller.js`
   - `backend/src/controllers/wardrobe.controller.js`
   - `backend/src/models/WardrobeItem.js`

3. Nơi metadata mùa được dùng:
   - Gợi ý outfit: `backend/src/controllers/recommendation.controller.js`
   - Packing list: `backend/src/controllers/packing.controller.js`
   - Báo cáo tủ đồ: `backend/src/controllers/wardrobe.controller.js`

4. Khi dò code:
   - Tìm field mùa trong `WardrobeItem`.
   - Sau đó tìm cách field này được đọc khi scoring outfit hoặc gom đồ theo chuyến đi.

## 10. Lookbook

Tài liệu chi tiết: `docs/features/09-lookbook-bo-suu-tap-outfit.md`

1. Frontend route: `/lookbook`
   - Khai báo trong `frontend/src/App.jsx`.

2. Page:
   - `frontend/src/pages/Lookbook.jsx`

3. API:
   - `GET /api/lookbook`
   - `POST /api/lookbook`
   - `PUT /api/lookbook/:id`
   - `POST /api/lookbook/:id/outfits`
   - `DELETE /api/lookbook/:id/outfits/:outfitId`
   - `GET /api/recommendation/history`

4. Backend:
   - `backend/src/routes/lookbook.routes.js`
   - `backend/src/controllers/lookbook.controller.js`
   - `backend/src/routes/recommendation.routes.js`
   - `backend/src/controllers/recommendation.controller.js`

5. Model:
   - `backend/src/models/LookbookCollection.js`
   - `backend/src/models/Outfit.js`

6. Điểm cần chú ý khi đọc:
   - Album chỉ lưu outfit được chọn.
   - Page frontend phải lọc outfit trong album theo đúng `outfitId`, không được trộn outfit từ album khác.

## 11. Chấm Điểm Tủ Đồ Tổng Thể

Tài liệu chi tiết: `docs/features/10-bao-cao-tu-do-tong-the.md`

1. Frontend route: `/wardrobe-report`
   - Khai báo trong `frontend/src/App.jsx`.

2. Page:
   - `frontend/src/pages/WardrobeReport.jsx`

3. API:
   - `GET /api/wardrobe/report`

4. Backend:
   - `backend/src/routes/wardrobe.routes.js`
   - `backend/src/controllers/wardrobe.controller.js`
   - Hàm cần đọc: `getWardrobeReport`.

5. Model:
   - `backend/src/models/WardrobeItem.js`
   - Có thể đọc thêm `backend/src/models/StyleProfile.js` nếu báo cáo so với hồ sơ cá nhân.

6. Kết quả trả về:
   - Điểm đa dạng màu.
   - Cân bằng category.
   - Phù hợp phong cách.
   - Sẵn sàng theo thời tiết.
   - Trùng lặp và gợi ý cải thiện.

## 12. Insight Cá Nhân

Tài liệu chi tiết: `docs/features/11-insight-ca-nhan.md`

1. Frontend route: `/insights`
   - Khai báo trong `frontend/src/App.jsx`.

2. Page:
   - `frontend/src/pages/Insight.jsx`

3. API:
   - `GET /api/insights`

4. Backend:
   - `backend/src/routes/insight.routes.js`
   - `backend/src/controllers/insight.controller.js`

5. Model:
   - `backend/src/models/WardrobeItem.js`
   - `backend/src/models/WearLog.js`
   - `backend/src/models/WishlistItem.js`
   - `backend/src/models/StyleProfile.js`

6. Cách đọc:
   - Đọc controller để xem dữ liệu được tổng hợp từ những collection nào.
   - Quay lại `Insight.jsx` để xem từng insight được hiển thị theo card nào.

## 13. Kế Hoạch Outfit

Tài liệu chi tiết: `docs/features/12-ke-hoach-outfit.md`

1. Frontend route: `/outfit-plans`
   - Khai báo trong `frontend/src/App.jsx`.

2. Page:
   - `frontend/src/pages/OutfitPlanner.jsx`

3. API:
   - `GET /api/recommendation/plans`
   - `POST /api/recommendation/plans`
   - `POST /api/recommendation/plans/:id/refresh`
   - `DELETE /api/recommendation/plans/:id`

4. Backend:
   - `backend/src/routes/recommendation.routes.js`
   - Các route `/plans` được chuyển sang `outfitPlanController`.
   - `backend/src/controllers/outfitPlan.controller.js`

5. Service và model:
   - `backend/src/services/weatherClient.js`
   - `backend/src/controllers/recommendation.controller.js`
   - `backend/src/models/OutfitPlan.js`
   - `backend/src/models/WardrobeItem.js`

6. Google Calendar:
   - Frontend tạo link chuyển sang Google Calendar.
   - Project không lưu hoặc đồng bộ trực tiếp với Google Calendar API.

## 14. Packing List

Tài liệu chi tiết: `docs/features/13-packing-list-ke-hoach-hanh-ly.md`

1. Frontend route: `/packing-list`
   - Khai báo trong `frontend/src/App.jsx`.

2. Page:
   - `frontend/src/pages/PackingList.jsx`

3. API:
   - `POST /api/packing/generate`

4. Backend:
   - `backend/src/routes/packing.routes.js`
   - `backend/src/controllers/packing.controller.js`

5. Model và service:
   - `backend/src/models/WardrobeItem.js`
   - `backend/src/services/weatherClient.js`
   - Có thể dùng logic scoring tương tự gợi ý outfit.

6. Cách đọc:
   - Bắt đầu ở form chọn điểm đến, ngày bắt đầu, số ngày.
   - Đi tới controller để xem cách lấy dự báo thời tiết và chia outfit theo từng ngày.
   - Quay lại page để xem checklist vali và gợi ý xếp vali.

## 15. Chấm Điểm Phối Màu

Tài liệu chi tiết: `docs/features/14-cham-diem-phoi-mau.md`

1. Frontend route: `/color-harmony`
   - Khai báo trong `frontend/src/App.jsx`.

2. Page:
   - `frontend/src/pages/ColorHarmony.jsx`

3. API:
   - `GET /api/wardrobe`
   - `POST /api/color/harmony`

4. Backend:
   - `backend/src/routes/color.routes.js`
   - `backend/src/controllers/color.controller.js`

5. Service:
   - `backend/src/services/colorTheory.js`

6. Model:
   - `backend/src/models/WardrobeItem.js`

7. Quay lại frontend:
   - Page hiển thị điểm màu trong dialog hoặc vùng kết quả.

## 16. Dọn Tủ Đồ Thông Minh

Tài liệu chi tiết: `docs/features/15-don-tu-do-thong-minh.md`

1. Frontend route: `/cleanup`
   - Khai báo trong `frontend/src/App.jsx`.

2. Page:
   - `frontend/src/pages/WardrobeCleanup.jsx`

3. API:
   - `GET /api/cleanup`
   - `POST /api/cleanup/ai-scan`
   - `DELETE /api/cleanup/items/bulk`

4. Backend:
   - `backend/src/routes/cleanup.routes.js`
   - `backend/src/controllers/cleanup.controller.js`

5. Model và service:
   - `backend/src/models/WardrobeItem.js`
   - `backend/src/models/User.js`
   - `backend/src/models/StyleProfile.js`
   - `backend/src/services/groqClient.js`
   - `backend/src/services/imageHash.service.js`

6. Cách đọc:
   - `GET /api/cleanup` là quét nhanh bằng rule.
   - Với ảnh local cũ chưa có `image_hash`, lượt quét này tạo bù dHash rồi mới tìm ảnh gần trùng trong nhóm cùng vai trò.
   - `POST /api/cleanup/ai-scan` là luồng có AI phân tích toàn bộ tủ đồ.
   - `DELETE /api/cleanup/items/bulk` xử lý xóa nhiều món được tick.

## 17. Thử Đồ AI

Tài liệu chi tiết: `docs/features/16-thu-do-ai.md`

1. Frontend route: `/try-on`
   - Khai báo trong `frontend/src/App.jsx`.

2. Page:
   - `frontend/src/pages/VirtualTryOn.jsx`

3. API:
   - `GET /api/wardrobe?page=1&limit=96`
   - `GET /api/try-on`
   - `POST /api/try-on`

4. Backend:
   - `backend/src/routes/tryon.routes.js`
   - `backend/src/controllers/tryon.controller.js`

5. Service:
   - `backend/src/services/tryOnProvider.js`

6. Model:
   - `backend/src/models/TryOnSession.js`
   - `backend/src/models/WardrobeItem.js`

7. Cách đọc:
   - Frontend chọn ảnh người và tối đa một món phần trên, một món quần.
   - Backend nhận ảnh qua multipart.
   - Controller gọi provider theo thứ tự cấu hình.
   - Nếu provider thật lỗi hoặc bị giới hạn, hệ thống dùng fallback demo để giữ luồng ổn định.

## 18. Admin Dashboard Và Taxonomy

Tài liệu chi tiết:

- `docs/features/17-admin-dashboard-quan-tri.md`
- `docs/features/18-taxonomy-danh-muc-metadata.md`

1. Frontend route: `/admin`
   - Khai báo trong `frontend/src/App.jsx`.
   - Chỉ user có quyền admin mới nên truy cập.

2. Page:
   - `frontend/src/pages/AdminDashboard.jsx`

3. API:
   - `GET /api/admin/dashboard`
   - `GET /api/admin/service-status`
   - `GET /api/admin/users`
   - `PUT /api/admin/users/:id/status`
   - `PUT /api/admin/users/:id/role`
   - `PUT /api/admin/users/:id/password`
   - `GET /api/admin/audit-logs`
   - `GET /api/admin/taxonomies`
   - `POST /api/admin/taxonomies`
   - `PUT /api/admin/taxonomies/:id`

4. Backend mount:
   - `backend/server.js`
   - `/api/admin` dùng `requireAuth` và `requireAdmin`.

5. Route:
   - `backend/src/routes/admin.routes.js`

6. Controller:
   - `backend/src/controllers/admin.controller.js`

7. Model:
   - `backend/src/models/User.js`
   - `backend/src/models/WardrobeItem.js`
   - `backend/src/models/Outfit.js`
   - `backend/src/models/WearLog.js`
   - `backend/src/models/WishlistItem.js`
   - `backend/src/models/TryOnSession.js`
   - `backend/src/models/Taxonomy.js`
   - `backend/src/models/AuditLog.js`

8. Service:
   - `backend/src/services/serviceStatus.service.js` kiểm tra MongoDB, Groq và trạng thái cấu hình provider mà không trả secret.

8. Cách đọc:
   - Đọc `requireAdmin` trước để hiểu vì sao user thường không vào được.
   - Đọc `getDashboard` để hiểu số liệu admin lấy từ collection nào.
   - Đọc các hàm user để hiểu khóa tài khoản, đổi role, đổi mật khẩu.
   - Đọc phần taxonomy để hiểu danh mục metadata dùng chung cho upload, filter và rule gợi ý.

## 19. Các Lệnh Tìm Code Nhanh

Khi muốn tự dò một luồng, có thể dùng `rg` trong terminal:

```powershell
rg -n "api/recommendation/generate" frontend/src backend/src
rg -n "generateRecommendation" backend/src
rg -n "WardrobeItem" backend/src/controllers backend/src/models
rg -n "router\." backend/src/routes
rg -n "requireAdmin|requireAuth" backend/src
```

## 20. Thứ Tự Học Project Khuyến Nghị

Nếu bạn muốn hiểu project từ dễ đến khó, nên đi theo lộ trình này:

1. Đọc `frontend/src/App.jsx` và `backend/server.js` để hiểu route tổng thể.
2. Đọc xác thực: `Login.jsx` -> `auth.routes.js` -> `auth.controller.js` -> `User.js`.
3. Đọc upload: `AddItem.jsx` -> `UploadBox.jsx` -> `upload.routes.js` -> `upload.controller.js` -> `WardrobeItem.js`.
4. Đọc tủ đồ: `Wardrobe.jsx` -> `wardrobe.routes.js` -> `wardrobe.controller.js`.
5. Đọc gợi ý outfit: `Recommendation.jsx` -> `recommendation.routes.js` -> `recommendation.controller.js`.
6. Đọc các module phụ thuộc outfit: lịch sử outfit, lịch mặc, wishlist, lookbook.
7. Đọc các module phân tích: báo cáo tủ đồ, insight, dọn tủ.
8. Đọc các module theo thời gian và chuyến đi: kế hoạch outfit, packing list.
9. Đọc thử đồ AI vì phần này liên quan upload file và adapter provider.
10. Đọc admin dashboard và taxonomy sau cùng để hiểu cách hệ thống quản trị toàn bộ dữ liệu.

Lộ trình này giúp bạn đi từ luồng cơ bản nhất đến các module tổng hợp nhiều dữ liệu, đúng với cách project hiện đang được tổ chức theo monolith Node.js Express và React frontend.
