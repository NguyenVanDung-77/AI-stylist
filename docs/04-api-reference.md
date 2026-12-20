# 04. Tài liệu API backend

## 1. Tổng quan

Backend cung cấp REST API dưới prefix `/api`. Hầu hết API yêu cầu JWT token, trừ nhóm `/api/auth`.

Quy ước:

- Request/response chính là JSON.
- Upload ảnh dùng `multipart/form-data`.
- Token gửi qua header:

```http
Authorization: Bearer <jwt_token>
```

Các endpoint admin yêu cầu user có role admin và không bị khóa.

## 2. Health check

### `GET /health`

Kiểm tra backend còn sống.

Response thường gồm trạng thái đơn giản như ok/status.

## 3. Auth API

Base path: `/api/auth`

### `POST /register`

Đăng ký tài khoản mới.

Input chính:

- `name`
- `email`
- `password`

Xử lý:

- Kiểm tra email đã tồn tại.
- Hash password.
- Tạo user role `user`.
- Trả token và thông tin user.

### `POST /login`

Đăng nhập.

Input:

- `email`
- `password`

Xử lý:

- Tìm user theo email.
- Kiểm tra password bằng bcrypt.
- Từ chối nếu user bị khóa.
- Cập nhật `lastLoginAt`.
- Trả JWT.

### `POST /google`

Đăng nhập bằng Google Identity Services.

Input:

- `credential`: ID token do Google trả về ở frontend.

Xử lý:

- Backend xác minh `credential` bằng `google-auth-library`.
- Client ID dùng để xác minh lấy từ biến môi trường `GOOGLE_CLIENT_ID`.
- Nếu email Google đã tồn tại trong hệ thống, backend liên kết thêm `googleId` nếu tài khoản chưa có.
- Nếu email chưa tồn tại, backend tạo user mới với `authProvider = google`.
- Tài khoản bị khóa vẫn bị từ chối đăng nhập.
- Sau khi xác thực thành công, backend trả JWT nội bộ giống đăng nhập bằng email/mật khẩu.

### `GET /me`

Lấy thông tin user hiện tại từ token.

Yêu cầu đăng nhập.

### `POST /onboarding`

Cập nhật thông tin onboarding ban đầu.

Thường dùng để lưu:

- Tên.
- Giới tính.
- Năm sinh.
- Sở thích cơ bản.

### `PUT /profile`

Cập nhật hồ sơ cơ bản của user.

### `PUT /change-password`

Đổi mật khẩu khi đã đăng nhập.

Input:

- Mật khẩu hiện tại.
- Mật khẩu mới.

### `POST /forgot-password`

Gửi OTP/mã reset về email.

Xử lý:

- Tạo mã reset có thời hạn.
- Gửi email qua SMTP.
- Không nên trả OTP ra frontend.

### `POST /reset-password`

Reset mật khẩu bằng OTP/mã reset.

Input:

- Email.
- OTP/mã reset.
- Mật khẩu mới.

## 4. Upload API

Base path: `/api`

### `POST /upload/analyze`

Upload ảnh để AI phân tích metadata nháp.

Yêu cầu:

- Đăng nhập.
- `multipart/form-data`.
- Tối đa 3 ảnh/lượt theo luồng hiện tại.

Xử lý:

- Nhận ảnh.
- Chuẩn hóa/đọc ảnh.
- Gọi Groq nếu có provider.
- Trả metadata nháp để frontend cho user chỉnh.

### `POST /upload`

Upload và lưu món đồ vào tủ.

Input gồm ảnh và metadata đã được user duyệt/chỉnh.

Kết quả:

- Tạo `WardrobeItem`.
- Trả item đã lưu.

## 5. Wardrobe API

Base path: `/api/wardrobe`

### `GET /`

Lấy danh sách tủ đồ.

Query thường dùng:

- Tìm kiếm.
- Category.
- Style.
- Occasion.
- Color family.
- Favorite.
- Page/limit.

Response:

- Danh sách item.
- Thông tin phân trang nếu có.

### `GET /analytics`

Lấy thống kê nhanh tủ đồ:

- Tổng món.
- Category phổ biến.
- Style phổ biến.
- Màu phổ biến.
- Gợi ý bổ sung.

### `GET /report`

Lấy báo cáo tủ đồ tổng thể:

- Điểm đa dạng màu.
- Điểm cân bằng category.
- Điểm phù hợp phong cách.
- Điểm thời tiết/mùa.
- Điểm trùng lặp.
- Nhóm món nên xem lại.

### `PUT /:id/favorite`

Bật/tắt yêu thích một món đồ.

### `PUT /:id`

Cập nhật metadata món đồ.

### `DELETE /:id`

Xóa món đồ khỏi tủ.

## 6. Recommendation API

Base path: `/api/recommendation`

### `POST /generate`

Tạo gợi ý outfit.

Input có thể gồm:

- `occasion`: dịp chọn nhanh.
- `customOccasion`: ngữ cảnh người dùng nhập.
- `occasionDetail`: chi tiết bổ sung như đá bóng, chạy bộ, tiệc công ty.
- `fengShuiEnabled`: bật/tắt phong thủy.
- `fengShuiDate`: ngày dùng để tính phong thủy.
- `fengShuiTone`: hướng phong thủy như cân bằng, tài lộc, trang nhã.
- Thông tin thời tiết từ context hoặc backend tự lấy.

Xử lý:

- Lấy wardrobe của user.
- Lấy profile/style/body/wear history.
- Áp rule engine theo dịp/thời tiết.
- Chấm điểm outfit.
- Tổng hợp phản hồi trước đây, rating lịch mặc, item yêu thích và StyleProfile để điều chỉnh có giới hạn điểm candidate.
- Gọi Groq viết giải thích nếu khả dụng.
- Trả outfit đề xuất, điểm và lý do.

Nếu rule engine không tìm được outfit đủ phù hợp cho ngữ cảnh đặc biệt, ví dụ `Thể thao` + `Đá bóng` nhưng tủ đồ thiếu áo/quần/giày đúng tính chất, endpoint trả HTTP `400`:

```json
{
  "error": "Tủ đồ hiện chưa có set đủ đúng để đi đá bóng...",
  "wishlistGoal": "sport",
  "wishlistDetail": "football",
  "wishlistMode": "ai"
}
```

Frontend dùng các trường `wishlistGoal`, `wishlistDetail`, `wishlistMode` để hiển thị nút chuyển sang trang `Cần mua`.

Response thành công còn có `personalization` với số bằng chứng, trạng thái `active`, tóm tắt xu hướng và các preference/avoidance hàng đầu. Score của outfit có thêm `personalizationAdjustment` và `personalizationNotes`.

### `POST /feedback`

Ghi nhận phản hồi để điều chỉnh các gợi ý outfit tiếp theo.

```json
{
  "itemIds": ["top_id", "bottom_id"],
  "occasion": "Hang ngay",
  "feedbackType": "rating",
  "rating": 4,
  "reason": "",
  "target": ""
}
```

- `feedbackType` nhận `like`, `dislike` hoặc `rating`.
- `reason` chỉ nhận `too_hot`, `wrong_occasion`, `not_my_style`, `color_not_preferred`, `other` hoặc chuỗi rỗng.
- `rating` bắt buộc là số nguyên từ 1 đến 5 khi `feedbackType = rating`.
- Backend kiểm tra toàn bộ `itemIds` thuộc tủ đồ của user đang đăng nhập và yêu cầu tối thiểu áo cùng quần/váy trước khi ghi nhận.

Response HTTP `201` trả thông báo và profile cá nhân hóa đã được tổng hợp lại.

### `POST /save`

Lưu outfit đã gợi ý vào lịch sử.

### `GET /history`

Lấy lịch sử outfit đã lưu.

### `PUT /history/:id/favorite`

Bật/tắt yêu thích outfit.

### `PUT /history/:id/worn`

Đánh dấu outfit đã mặc.

### `DELETE /history/:id`

Xóa outfit khỏi lịch sử.

### `GET /plans`

Lấy danh sách kế hoạch outfit tương lai.

### `POST /plans`

Tạo kế hoạch outfit.

Input:

- `title`
- `occasion`
- `customOccasion`
- `scheduledAt`
- `location`
- tùy chọn phong thủy

Xử lý:

- Lấy forecast gần thời điểm `scheduledAt`.
- Tạo outfit snapshot.
- Lưu `OutfitPlan`.

### `POST /plans/:id/refresh`

Cập nhật lại dự báo và outfit cho kế hoạch.

### `DELETE /plans/:id`

Xóa kế hoạch.

## 7. Packing API

Base path: `/api/packing`

### `POST /generate`

Tạo packing list cho chuyến đi.

Input:

- `destination`: điểm đến có sẵn.
- `customDestination`: điểm đến tự nhập.
- `startDate`: ngày bắt đầu.
- `days`: số ngày.
- `tripType`: loại chuyến đi như du lịch phố, đi biển, công tác, nghỉ dưỡng, nơi mát/lạnh.
- `notes`: ghi chú.

Xử lý:

- Nếu có `customDestination`, ưu tiên custom và vô hiệu logic chọn destination cố định.
- Lấy forecast cho điểm đến.
- Chọn outfit theo từng ngày.
- Gom checklist vali theo nhóm.
- Gợi ý vật dụng thêm và mẹo xếp vali.

## 8. Wear Logs API

Base path: `/api/wear-logs`

### `GET /`

Lấy lịch sử mặc đồ.

### `GET /stats`

Lấy thống kê:

- Số lượt đã ghi.
- Món mặc nhiều.
- Món lâu chưa mặc.
- Món chưa từng mặc.

### `POST /`

Ghi một lần mặc đồ.

Input:

- `outfitId` nếu có.
- `itemIds`.
- `wornDate`.
- `occasion`.
- `rating`.
- `notes`.

### `DELETE /:id`

Xóa wear log.

## 9. Wishlist API

Base path: `/api/wishlist`

### `GET /`

Lấy danh sách cần mua.

### `GET /suggestions`

Lấy gợi ý cần mua từ khoảng trống tủ đồ.

Query:

- `goal`: mục tiêu mua đồ, ví dụ `balanced`, `work_more`, `weekend`, `beach_trip`, `sport`, `party`, `travel_light`.
- `mode`: nguồn gợi ý, gồm `ai` hoặc `rule`. Nếu không truyền, backend mặc định dùng `ai`.
- `detail`: ngữ cảnh con tùy chọn, hiện dùng cho thể thao như `football`, `running`, `gym`. Ví dụ `goal=sport&detail=football` để gợi ý món cần mua cho đá bóng.

Ví dụ:

- Thiếu giày trung tính.
- Thiếu áo basic dễ phối.
- Thiếu áo khoác/lớp ngoài.

Response có thêm các trường:

- `mode`: chế độ frontend yêu cầu.
- `source`: nguồn thực tế tạo gợi ý, có thể là `ai`, `rule` hoặc `rule_fallback`.
- `fallback`: `true` nếu chọn AI nhưng backend phải quay về rule hệ thống.
- `aiError`: thông báo ngắn khi AI không khả dụng.

### `POST /`

Thêm một món vào wishlist.

### `POST /suggestions/import`

Thêm nhiều gợi ý vào wishlist.

Body:

- `goal`: mục tiêu mua đồ.
- `detail`: ngữ cảnh con tùy chọn, ví dụ `football`.
- `mode`: `ai` hoặc `rule`.

Nếu nguồn thực tế là AI, wishlist item được lưu với `source = ai`. Nếu dùng rule hoặc fallback, item được lưu với `source = wardrobe_gap`.

### `PUT /:id`

Cập nhật trạng thái/ưu tiên/lý do.

### `DELETE /:id`

Xóa món khỏi wishlist.

## 10. Lookbook API

Base path: `/api/lookbook`

### `GET /`

Lấy danh sách album lookbook.

Backend có thể tạo các album mặc định nếu user chưa có.

### `POST /`

Tạo album mới.

### `PUT /:id`

Cập nhật album.

### `POST /:id/outfits`

Thêm outfit đã lưu vào album cụ thể.

Quan trọng:

- Outfit phải được thêm vào đúng album user đang chọn.
- Không tự nhảy sang album khác.
- Backend cần kiểm tra outfit thuộc user hiện tại.

### `DELETE /:id/outfits/:outfitId`

Xóa outfit khỏi album.

### `DELETE /:id`

Xóa album.

## 11. Insights API

Base path: `/api/insights`

### `GET /`

Lấy phân tích cá nhân:

- Màu dùng nhiều nhất.
- Style dùng nhiều nhất.
- Món thiếu.
- Tỷ lệ món chưa từng mặc.
- Gợi ý tuần này.

## 12. Weather API

Base path: `/api/weather`

### `GET /current`

Lấy thời tiết hiện tại cho địa điểm đang chọn.

Backend chuẩn hóa dữ liệu để frontend dùng:

- Nhiệt độ.
- Mô tả.
- Có mưa hay không.
- Nóng/mát/lạnh.
- Ban ngày/ban đêm.
- Theme thời tiết.

## 13. Color API

Base path: `/api/color`

### `POST /harmony`

Chấm điểm phối màu giữa hai món đồ.

Input:

- ID hoặc metadata của hai item.

Output:

- Điểm hài hòa.
- Lý do.
- Gợi ý cân bằng màu.

## 14. Cleanup API

Base path: `/api/cleanup`

### `GET /`

Quét rule nhanh để tìm:

- Nhóm món tương tự.
- Ảnh gần trùng nếu ảnh cùng loại, độ dài và vai trò mùa có dHash rất gần.
- Khoảng trống trong tủ.
- Món lệch profile.

Với ảnh local chưa có `image_hash`, endpoint tạo dHash nền nhẹ, lưu lại vào `WardrobeItem` rồi mới đối chiếu. Nó không tải ảnh từ URL ngoài và không gọi AI.

### `POST /ai-scan`

Gọi AI/Groq để phân tích tủ đồ sâu hơn nếu có provider.

### `DELETE /items/bulk`

Xóa nhiều món sau khi user chọn và xác nhận.

## 15. Profile API

Base path: `/api/profile`

### `GET /`

Lấy profile cá nhân, style profile và body profile.

### `PUT /style`

Cập nhật phong cách cá nhân.

### `PUT /body`

Cập nhật vóc dáng.

## 16. Try-on API

Base path: `/api/try-on`

### `GET /`

Lấy lịch sử phiên thử đồ.

### `POST /`

Tạo ảnh thử đồ AI.

Input:

- Ảnh người.
- Tối đa một món phần trên.
- Tối đa một món phần dưới.

Xử lý:

- Chuẩn hóa ảnh.
- Xác định đúng nhóm đồ: top/outerwear/dress là phần trên, bottoms là phần dưới.
- Chạy provider theo chuỗi.
- Lưu `TryOnSession`.
- Trả ảnh thật nếu provider thành công hoặc fallback demo nếu lỗi.

## 17. Admin API

Base path: `/api/admin`

Yêu cầu:

- Đăng nhập.
- Role admin.

### `GET /service-status`

Lấy tình trạng vận hành an toàn của backend, MongoDB và các cấu hình/tích hợp ngoài. Có thể thêm query `?refresh=true` để bỏ cache 45 giây và kiểm tra lại ngay.

Endpoint trả `overall`, `checkedAt`, `fromCache` và danh sách service. Trạng thái có thể là `ready`, `configured`, `degraded`, `not_configured` hoặc `unavailable`.

- MongoDB được ping trực tiếp.
- Groq gọi API liệt kê model theo từng key cấu hình, chỉ trả tổng số key phản hồi và model sẵn sàng; không trả key.
- LightX, OpenWeather và SMTP là kiểm tra cấu hình, không phát sinh thao tác thử đồ, gửi mail hay request thời tiết.

### `GET /dashboard`

Lấy thống kê hệ thống:

- Tổng user.
- User active/locked.
- Số admin.
- Món đã upload.
- Lượt AI phân tích.
- Outfit đã tạo.
- Lịch mặc.
- Wishlist.
- Lỗi AI/provider.
- Top category/style/occasion.
- Provider thử đồ.

### `GET /users`

Danh sách user có filter role/status/search.

### `PUT /users/:id/status`

Khóa/mở user.

Super admin không được tự khóa.

### `PUT /users/:id/role`

Đổi role user/admin.

Super admin không được hạ xuống user.

### `PUT /users/:id/password`

Admin hỗ trợ đổi mật khẩu user.

### `GET /audit-logs`

Xem log thao tác admin.

### `GET /taxonomies`

Lấy danh sách taxonomy.

### `POST /taxonomies`

Tạo taxonomy mới.

### `PUT /taxonomies/:id`

Cập nhật/bật/tắt taxonomy.
