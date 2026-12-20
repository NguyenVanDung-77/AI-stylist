# 3. Database & Đánh Giá Hệ Thống
**Dự án:** Smart Fashion Wardrobe & AI Styling Assistant  
**Định hướng:** mở rộng CSDL đủ quy mô đồ án 8 tín chỉ nhưng vẫn giữ backend monolith nhẹ.

---

## 3.1 Nguyên Tắc Thiết Kế CSDL

- Dữ liệu tủ đồ thuộc về từng user.
- Admin quản lý danh mục, rule và cấu hình hệ thống.
- Recommendation phải chạy được bằng rule/scoring, không phụ thuộc Groq.
- Groq chỉ là lớp viết giải thích outfit tự nhiên hơn.
- Không dùng vector embedding trong MVP.
- Không lưu dữ liệu nhạy cảm quá mức nếu không cần.
- Các bảng quan trọng nên có `createdAt`, `updatedAt`.
- Các thao tác admin quan trọng nên ghi audit log.

---

## 3.2 Collections Hiện Tại

### `users`
Trạng thái: `[x]` đã có cơ bản, cần mở rộng.

Fields hiện có:
- `_id`: ObjectId.
- `name`: String.
- `email`: String, unique.
- `password`: String, bcrypt hash.
- `gender`: String.
- `birthYear`: Number.
- `onboardingCompleted`: Boolean.
- `resetPasswordToken`: String.
- `resetPasswordExpires`: Date.
- `createdAt`: Date.
- `updatedAt`: Date.

Đã bổ sung:
- `role`: `user | admin`, default `user`.
- `status`: `active | locked`, default `active`.
- `language`: `vi | en`.
- `lastLoginAt`: Date.

### `wardrobeitems`
Trạng thái: `[x]` đã có, cần mở rộng nhẹ.

Fields hiện có:
- `_id`: ObjectId.
- `userId`: String.
- `originalName`: String.
- `image_url`: String.
- `category`: String.
- `hex_colors`: Array[String].
- `detected_tags`: Array[String].
- `pattern`: String.
- `season`: String.
- `occasion`: String.
- `material`: String.
- `style`: String.
- `fit`: String.
- `length`: String.
- `warmth_level`: Number.
- `color_family`: String.
- `isFavorite`: Boolean.
- `metadata_source`: String.
- `last_worn_date`: Date.
- `createdAt`: Date.

Nên thêm:
- `metadataQualityScore`: Number.
- `notes`: String.
- `archivedAt`: Date.
- `updatedAt`: Date.

### `outfits`
Trạng thái: `[x]` đã có để lưu history/favorite/worn date.

Fields:
- `_id`: ObjectId.
- `userId`: String.
- `items`: Array item id.
- `occasion`: String.
- `source`: `groq | fallback | scoring`.
- `explanation`: String.
- `scores`: Object.
- `isFavorite`: Boolean.
- `wornDate`: Date.
- `createdAt`: Date.
- `updatedAt`: Date.

Nên mở rộng:
- `feedbackSummary`: Object.
- `plannedDate`: Date.
- `tags`: Array[String].

---

## 3.3 Collections Nên Bổ Sung

### `styleprofiles`
Trạng thái: `[x]` đã có model và API user profile cơ bản.

Mục đích: cá nhân hóa recommendation theo gu người dùng.

Fields đề xuất:
- `_id`: ObjectId.
- `userId`: ObjectId/String.
- `preferredStyles`: Array[String].
- `avoidStyles`: Array[String].
- `preferredColors`: Array[String].
- `avoidColors`: Array[String].
- `preferredFits`: Array[String].
- `boldnessLevel`: `low | medium | high`.
- `commonOccasions`: Array[String].
- `notes`: String.
- `createdAt`: Date.
- `updatedAt`: Date.

### `bodyprofiles`
Trạng thái: `[x]` đã có model và API user profile cơ bản.

Mục đích: gợi ý form/fitting nhẹ, không dùng dữ liệu nhạy cảm quá mức.

Fields đề xuất:
- `_id`: ObjectId.
- `userId`: ObjectId/String.
- `heightCm`: Number.
- `weightKg`: Number.
- `bodyShape`: String.
- `fitPreference`: `slim | regular | relaxed | oversized`.
- `comfortNotes`: String.
- `createdAt`: Date.
- `updatedAt`: Date.

### `taxonomies`
Trạng thái: `[~]` đã có model, API admin và seed dữ liệu mặc định; chưa thay toàn bộ option cứng ở user UI.

Mục đích: admin quản lý danh mục thay vì hard-code.

Fields đề xuất:
- `_id`: ObjectId.
- `type`: `category | style | occasion | color_family | season | fit | pattern`.
- `code`: String.
- `label`: Object `{ vi, en }`.
- `description`: Object `{ vi, en }`.
- `sortOrder`: Number.
- `isActive`: Boolean.
- `createdBy`: ObjectId/String.
- `createdAt`: Date.
- `updatedAt`: Date.

### `stylerules`
Mục đích: rule engine quản trị được, thay vì hard-code toàn bộ.

Fields đề xuất:
- `_id`: ObjectId.
- `name`: String.
- `type`: `color | category | occasion | season | style | fit`.
- `conditions`: Object.
- `scoreDelta`: Number.
- `priority`: Number.
- `explanation`: Object `{ vi, en }`.
- `isActive`: Boolean.
- `createdBy`: ObjectId/String.
- `createdAt`: Date.
- `updatedAt`: Date.

Ví dụ rule:
- Formal + Sneakers: `scoreDelta = -10`.
- Neutral color + Bold color: `scoreDelta = +12`.
- Party + Bold color: `scoreDelta = +8`.
- Work + Minimalist/Formal: `scoreDelta = +10`.

### `wearlogs`
Trạng thái: `[~]` đã có model, API list/stats/create và tự ghi log khi outfit được đánh dấu đã mặc.

Mục đích: lưu lịch sử mặc đồ thật của user.

Fields đề xuất:
- `_id`: ObjectId.
- `userId`: ObjectId/String.
- `outfitId`: ObjectId/String, optional.
- `itemIds`: Array[ObjectId/String].
- `wornDate`: Date.
- `occasion`: String.
- `rating`: Number.
- `notes`: String.
- `createdAt`: Date.

### `outfitplans`
Mục đích: lên lịch mặc đồ theo ngày.

Fields đề xuất:
- `_id`: ObjectId.
- `userId`: ObjectId/String.
- `outfitId`: ObjectId/String.
- `plannedDate`: Date.
- `occasion`: String.
- `status`: `planned | worn | skipped`.
- `notes`: String.
- `createdAt`: Date.
- `updatedAt`: Date.

### `recommendationfeedbacks`
Mục đích: user đánh giá outfit để cải thiện scoring.

Fields đề xuất:
- `_id`: ObjectId.
- `userId`: ObjectId/String.
- `outfitId`: ObjectId/String.
- `rating`: Number.
- `liked`: Boolean.
- `reasons`: Array[String].
- `comment`: String.
- `createdAt`: Date.

### `wardrobeauditreports`
Mục đích: lưu lịch sử dọn tủ và chứng minh hệ thống có phân tích dữ liệu.

Fields đề xuất:
- `_id`: ObjectId.
- `userId`: ObjectId/String.
- `cleanupScore`: Number.
- `metadataIssueCount`: Number.
- `staleItemCount`: Number.
- `similarGroupCount`: Number.
- `gapCodes`: Array[String].
- `summary`: Object.
- `createdAt`: Date.

### `uploads`
Mục đích: theo dõi file upload và hỗ trợ thống kê/admin.

Fields đề xuất:
- `_id`: ObjectId.
- `userId`: ObjectId/String.
- `wardrobeItemId`: ObjectId/String.
- `originalName`: String.
- `storedPath`: String.
- `mimeType`: String.
- `size`: Number.
- `status`: `stored | failed | deleted`.
- `errorMessage`: String.
- `createdAt`: Date.

### `systemsettings`
Mục đích: admin cấu hình hệ thống.

Fields đề xuất:
- `_id`: ObjectId.
- `key`: String, unique.
- `value`: Mixed.
- `description`: String.
- `updatedBy`: ObjectId/String.
- `updatedAt`: Date.

Ví dụ settings:
- `groq_enabled`.
- `max_upload_files`.
- `max_upload_size_mb`.
- `default_language`.

### `auditlogs`
Trạng thái: `[x]` đã có model cơ bản.

Mục đích: ghi lại thao tác quan trọng của admin.

Fields đề xuất:
- `_id`: ObjectId.
- `actorId`: ObjectId/String.
- `actorRole`: String.
- `action`: String.
- `targetType`: String.
- `targetId`: String.
- `metadata`: Object.
- `createdAt`: Date.

---

## 3.4 Quan Hệ Dữ Liệu Chính

```mermaid
erDiagram
    USERS ||--o{ WARDROBEITEMS : owns
    USERS ||--o{ OUTFITS : creates
    USERS ||--|| STYLEPROFILES : has
    USERS ||--|| BODYPROFILES : has
    USERS ||--o{ WEARLOGS : records
    USERS ||--o{ OUTFITPLANS : plans
    USERS ||--o{ RECOMMENDATIONFEEDBACKS : gives
    USERS ||--o{ WARDROBEAUDITREPORTS : receives

    OUTFITS ||--o{ RECOMMENDATIONFEEDBACKS : gets
    OUTFITS ||--o{ WEARLOGS : worn_as
    OUTFITS ||--o{ OUTFITPLANS : scheduled_as

    WARDROBEITEMS ||--o{ WEARLOGS : included_in
    TAXONOMIES ||--o{ WARDROBEITEMS : classifies
    STYLERULES }o--|| USERS : managed_by_admin
    AUDITLOGS }o--|| USERS : actor
```

Ghi chú: MongoDB không bắt buộc foreign key cứng, nhưng nên lưu ObjectId/String nhất quán và index các field thường query.

---

## 3.5 Index Nên Có

### `users`
- `email` unique.
- `role`.
- `status`.

### `wardrobeitems`
- `userId`.
- `userId + category`.
- `userId + style`.
- `userId + occasion`.
- `userId + color_family`.
- `userId + isFavorite`.
- `userId + createdAt`.

### `outfits`
- `userId`.
- `userId + isFavorite`.
- `userId + wornDate`.
- `userId + createdAt`.

### `wearlogs`
- `userId + wornDate`.
- `userId + occasion`.
- `itemIds`.

### `taxonomies`
- `type + code` unique.
- `type + isActive`.

### `stylerules`
- `type + isActive`.
- `priority`.

### `auditlogs`
- `actorId + createdAt`.
- `targetType + targetId`.

---

## 3.6 Đánh Giá Chức Năng

### User Features
- Đăng ký/đăng nhập đúng.
- User bị khóa không thể dùng hệ thống.
- User chỉ xem/sửa được dữ liệu của mình.
- Upload 1 ảnh và 5 ảnh.
- Sửa/xóa/favorite item.
- Filter/search wardrobe.
- Tạo outfit có đủ top/bottom/shoes nếu dữ liệu đủ.
- Lưu outfit yêu thích.
- Đánh dấu đã mặc.
- Chấm phối màu.
- Dọn tủ đồ.
- Gửi feedback outfit.

### Admin Features
- Admin đăng nhập và vào được admin dashboard.
- User thường không vào được admin route.
- Admin xem danh sách user.
- Admin khóa/mở user.
- Admin đổi role.
- Admin CRUD taxonomy.
- Admin CRUD style rule.
- Admin xem feedback.
- Admin xem thống kê hệ thống.
- Audit log ghi đúng thao tác quan trọng.

---

## 3.7 Đánh Giá Chất Lượng Recommendation

Các tiêu chí nên dùng trong báo cáo:

- Outfit có đủ category cần thiết không.
- Outfit có đúng occasion không.
- Màu sắc có hài hòa không.
- Có tránh món vừa mặc gần đây không.
- Có ưu tiên style/màu user thích không.
- Explanation có dễ hiểu không.
- User có lưu/favorite outfit không.
- User feedback tích cực hay tiêu cực.

Chỉ số có thể đo:
- Tỷ lệ outfit được favorite.
- Điểm rating trung bình.
- Tỷ lệ outfit bị dislike.
- Số lần user chỉnh metadata sau upload.
- Số lần user dùng lại outfit đã lưu.

---

## 3.8 Đánh Giá Hiệu Năng

Vì hệ thống giữ kiến trúc nhẹ, cần chứng minh:

- App chạy được chỉ với frontend + backend + MongoDB.
- Upload 5 ảnh không lỗi.
- Wardrobe list tải nhanh với 100-500 item/user.
- Recommendation fallback trả kết quả khi không có Groq key.
- Groq lỗi không làm sập app.
- Admin dashboard query không quá chậm.

---

## 3.9 Roadmap Database

### Phase 1: Role & Admin Cơ Bản
- `[x]` Thêm `role`, `status` vào `users`.
- `[x]` Thêm `auditlogs`.
- `[x]` Admin dashboard cơ bản.
- `[x]` Admin user management cơ bản.

### Phase 2: Danh Mục & Rule Engine
- Thêm `taxonomies`.
- Thêm `stylerules`.
- Chuyển option cứng sang lấy từ backend.
- Recommendation đọc rule từ DB.

### Phase 3: Cá Nhân Hóa
- Thêm `styleprofiles`.
- Thêm `bodyprofiles`.
- Thêm `recommendationfeedbacks`.
- Scoring cá nhân hóa theo profile/feedback.

### Phase 4: Lịch Sử & Báo Cáo
- Thêm `wearlogs`.
- Thêm `outfitplans`.
- Thêm `wardrobeauditreports`.
- Dashboard user/admin nâng cao.
- Capsule wardrobe.

---

## 3.10 Kết Luận Thiết Kế

CSDL mới đủ dày cho đồ án 8 tín chỉ vì có:

- Phân quyền.
- CRUD nghiệp vụ user.
- CRUD quản trị admin.
- Recommendation có scoring/rule engine.
- Cá nhân hóa.
- Feedback loop.
- Lịch sử mặc đồ.
- Báo cáo và thống kê.
- Audit log.

Tuy vậy hệ thống vẫn nhẹ vì không thêm AI local, không thêm microservice và không phụ thuộc service ngoài để chạy các chức năng chính.
