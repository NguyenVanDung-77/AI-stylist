# 03. Thiết kế cơ sở dữ liệu

## 1. Tổng quan

Dự án dùng MongoDB với Mongoose. Cơ sở dữ liệu được thiết kế xoay quanh user và tủ đồ cá nhân. Mỗi user có dữ liệu riêng: món đồ, outfit, lịch mặc, wishlist, lookbook, kế hoạch outfit, hồ sơ phong cách và vóc dáng.

Các collection chính:

- `users`
- `wardrobeitems`
- `outfits`
- `outfitplans`
- `wearlogs`
- `wishlistitems`
- `lookbookcollections`
- `styleprofiles`
- `bodyprofiles`
- `taxonomies`
- `tryonsessions`
- `auditlogs`

Thiết kế ưu tiên:

- Dễ truy vấn theo `userId`.
- Metadata rõ ràng để filter/scoring.
- Lưu snapshot cho các kết quả có thể thay đổi theo thời gian như outfit plan.
- Cho phép fallback khi AI không hoạt động.
- Dễ giải thích trong đồ án.

## 2. User

Model `User` lưu tài khoản và thông tin nhận dạng cơ bản.

Các trường chính:

- `name`: tên hiển thị.
- `email`: email đăng nhập, unique, lowercase.
- `password`: mật khẩu đã hash bằng bcrypt.
- `gender`: giới tính, dùng cho profile và ràng buộc gợi ý.
- `birthYear`: năm sinh, dùng cho phong thủy cơ bản.
- `birthDate`: ngày sinh nếu user cập nhật chi tiết hơn.
- `role`: `user` hoặc `admin`.
- `status`: `active` hoặc `locked`.
- `language`: `vi` hoặc `en`.
- `lastLoginAt`: lần đăng nhập gần nhất.
- `onboardingCompleted`: đánh dấu đã hoàn tất onboarding.
- `resetPasswordToken`: mã/token reset đã hash hoặc lưu phục vụ reset.
- `resetPasswordExpires`: thời điểm hết hạn mã reset.

Lý do thiết kế:

- Email là định danh đăng nhập.
- Role/status phục vụ phân quyền admin.
- Birth year/date phục vụ phong thủy.
- Reset token/expires phục vụ quên mật khẩu qua email.

## 3. WardrobeItem

Model `WardrobeItem` là trung tâm của hệ thống. Mỗi document là một món đồ trong tủ của user.

Các trường chính:

- `userId`: chủ sở hữu món đồ.
- `originalName`: tên file hoặc tên gốc.
- `image_url`: URL ảnh đã upload.
- `image_hash`: dHash 64-bit của ảnh local, dùng làm tín hiệu phát hiện ảnh gần trùng trong module Dọn tủ; ảnh không có file local khả dụng có thể chưa có hash.
- `category`: loại đồ, ví dụ `Tops`, `Bottoms`, `Outerwear`, `Shoes`.
- `hex_colors`: danh sách màu hex phát hiện hoặc nhập.
- `detected_tags`: tag AI phát hiện.
- `pattern`: họa tiết, ví dụ trơn, caro, sọc.
- `season`: mùa phù hợp, ví dụ hè, mưa, lạnh, bốn mùa.
- `occasion`: dịp mặc mặc định.
- `material`: chất liệu.
- `style`: phong cách.
- `fit`: form dáng.
- `length`: độ dài.
- `warmth_level`: độ ấm, dùng để tránh áo khoác dày khi trời nóng.
- `color_family`: nhóm màu, ví dụ trung tính, sáng màu, tối màu, pastel, nổi bật.
- `isFavorite`: đánh dấu yêu thích.
- `metadata_source`: nguồn metadata, ví dụ `manual` hoặc `imported`.
- `last_worn_date`: lần mặc gần nhất.
- `createdAt`: ngày tạo.

Lý do thiết kế:

- Gợi ý outfit cần nhiều metadata hơn chỉ ảnh và tên.
- `warmth_level`, `season`, `material` giúp rule engine hiểu thời tiết.
- `color_family` giúp phối màu, phong thủy, wishlist và báo cáo.
- `last_worn_date` giúp giảm lặp outfit và gợi ý món lâu chưa mặc.
- `image_hash` không dùng để nhận dạng thương hiệu hay tìm ảnh trên Internet; nó chỉ so cấu trúc ảnh đã upload trong phạm vi tủ đồ của cùng người dùng.

## 4. Outfit

Model `Outfit` lưu một bộ outfit đã tạo/lưu.

Các trường chính:

- `userId`: chủ sở hữu.
- `items`: danh sách `WardrobeItem` trong outfit.
- `occasion`: dịp outfit được tạo.
- `source`: nguồn tạo, ví dụ `groq`, `fallback`, `scoring`.
- `explanation`: lý do gợi ý.
- `scores`: điểm thành phần:
  - `colorScore`
  - `occasionScore`
  - `weatherScore`
  - `recencyScore`
  - `fengShuiScore`
  - `personalizationAdjustment`: điểm cộng/trừ có giới hạn từ phản hồi, rating lịch mặc, item yêu thích và StyleProfile.
  - `personalizationNotes`: ghi chú ngắn giải thích điều chỉnh cá nhân hóa.
  - `totalScore`
- `isFavorite`: outfit yêu thích.
- `wornDate`: ngày mặc nếu đã đánh dấu.
- `createdAt`, `updatedAt`.

Lý do thiết kế:

- Outfit cần lưu lại snapshot của kết quả gợi ý.
- Điểm thành phần giúp báo cáo rõ ràng và dễ demo.
- `source` giúp biết outfit đến từ AI hay scoring.

## 5. RecommendationFeedback

Collection `RecommendationFeedback` lưu phản hồi trực tiếp của người dùng trên outfit đang được gợi ý. Đây là dữ liệu đầu vào cho lớp cá nhân hóa scoring, không thay thế Outfit hoặc WearLog.

Các trường chính:

- `userId`: chủ sở hữu phản hồi.
- `itemIds`: các item của outfit thuộc chính user.
- `occasion`: dịp/ngữ cảnh gợi ý.
- `feedbackType`: `like`, `dislike`, `rating` hoặc `replace`.
- `reason`: lý do không phù hợp có kiểm soát như `too_hot`, `wrong_occasion`, `not_my_style`, `color_not_preferred`, `other`.
- `rating`: từ 1 đến 5, chỉ dùng với phản hồi dạng đánh giá.
- `target`: vai trò item được đổi nếu sự kiện xuất phát từ chức năng thay món.
- `createdAt`: thời điểm ghi nhận.

Schema có index ghép `userId + createdAt` để lấy phản hồi gần đây hiệu quả. Lớp tổng hợp hiện đọc tối đa 160 phản hồi gần nhất của mỗi user.

## 6. OutfitPlan

Model `OutfitPlan` lưu kế hoạch mặc đồ trong tương lai.

Các trường chính:

- `userId`: chủ sở hữu.
- `title`: tên kế hoạch.
- `occasion`: dịp mặc.
- `customOccasion`: ngữ cảnh tùy chỉnh.
- `scheduledAt`: ngày giờ dự kiến mặc.
- `location`: địa điểm gồm label, city, lat, lon.
- `weather`: dữ liệu thời tiết/dự báo tại thời điểm lập kế hoạch.
- `outfitSnapshot`: outfit được chọn tại thời điểm tạo/cập nhật.
- `source`: nguồn gợi ý.
- `fengShui`: thông tin phong thủy nếu bật.
- `lastWeatherRefreshAt`: lần cập nhật thời tiết gần nhất.
- `nextWeatherRefreshAt`: lần nên cập nhật kế tiếp.
- `status`: `active`, `completed`, `cancelled`.
- `createdAt`, `updatedAt`.

Lý do thiết kế:

- Kế hoạch tương lai cần lưu snapshot vì tủ đồ hoặc thời tiết có thể thay đổi.
- `lastWeatherRefreshAt` và `nextWeatherRefreshAt` hỗ trợ logic cập nhật dự báo khoảng mỗi giờ khi cần.
- Không cần notification riêng vì dùng Google Calendar deep link.

## 7. WearLog

Model `WearLog` lưu lịch sử mặc đồ.

Các trường chính:

- `userId`: chủ sở hữu.
- `outfitId`: outfit đã mặc nếu có.
- `itemIds`: các món đã mặc.
- `wornDate`: ngày mặc.
- `occasion`: dịp mặc.
- `rating`: đánh giá cảm nhận 1-5.
- `notes`: ghi chú.
- `createdAt`.

Lý do thiết kế:

- Dữ liệu lịch sử mặc giúp biết món nào dùng nhiều, món nào lâu chưa mặc.
- Gợi ý outfit có thể giảm lặp món.
- Dọn tủ thông minh hơn vì biết món ít dùng.

Khi tạo wear log, backend cập nhật `last_worn_date` cho các `WardrobeItem` liên quan.

## 8. WishlistItem

Model `WishlistItem` lưu danh sách cần mua.

Các trường chính:

- `userId`: chủ sở hữu.
- `title`: tên món cần mua, ví dụ “giày sneaker trắng”.
- `category`: loại đồ.
- `color_family`: nhóm màu nên mua.
- `season`: mùa phù hợp.
- `priority`: `high`, `medium`, `low`.
- `reason`: lý do nên mua.
- `source`: `manual`, `wardrobe_gap`, `cleanup`, `ai`.
- `status`: `open`, `bought`, `dismissed`.
- `createdAt`, `updatedAt`.

Lý do thiết kế:

- Wishlist biến “khoảng trống tủ đồ” thành kế hoạch mua sắm rõ ràng.
- Có thể lưu gợi ý tự động hoặc món user tự thêm.
- `status` giúp theo dõi đã mua/bỏ qua.

## 9. LookbookCollection

Model `LookbookCollection` lưu album outfit.

Các trường chính:

- `userId`: chủ sở hữu.
- `name`: tên album.
- `slug`: mã album ổn định theo user.
- `description`: mô tả.
- `coverColor`: màu bìa.
- `outfitIds`: danh sách outfit trong album.
- `createdAt`, `updatedAt`.

Index quan trọng:

- Unique `{ userId, slug }`.

Lý do thiết kế:

- Một user có thể tạo nhiều album như đi học, đi làm, đi chơi, hẹn hò, du lịch.
- Album chỉ lưu reference tới Outfit để tránh nhân bản dữ liệu.
- Card album chỉ nên hiển thị 1-2 ảnh đại diện; xem chi tiết mới hiển thị toàn bộ outfit.

## 10. StyleProfile

Model `StyleProfile` lưu phong cách cá nhân.

Các trường chính:

- `userId`: unique.
- `preferredStyles`: style yêu thích.
- `avoidStyles`: style nên tránh.
- `preferredColors`: màu yêu thích.
- `avoidColors`: màu nên tránh.
- `preferredFits`: form yêu thích.
- `boldnessLevel`: mức nổi bật `low`, `medium`, `high`.
- `commonOccasions`: dịp thường mặc.
- `notes`: ghi chú.

Lý do thiết kế:

- Gợi ý outfit không chỉ theo thời tiết mà còn phải theo gu người dùng.
- Báo cáo có thể so sánh tủ đồ với hồ sơ cá nhân.

## 11. BodyProfile

Model `BodyProfile` lưu vóc dáng và sở thích form.

Các trường chính:

- `userId`: unique.
- `heightCm`: chiều cao.
- `weightKg`: cân nặng.
- `bodyShape`: dáng người.
- `fitPreference`: `slim`, `regular`, `relaxed`, `oversized`.
- `comfortNotes`: ghi chú thoải mái.

Lý do thiết kế:

- Dữ liệu vóc dáng giúp gợi ý form phù hợp hơn.
- Có thể dùng về sau cho try-on hoặc mua đồ ngoài tủ.

## 12. Taxonomy

Model `Taxonomy` quản lý danh mục dùng cho metadata.

Các trường chính:

- `type`: nhóm taxonomy:
  - `category`
  - `style`
  - `occasion`
  - `color_family`
  - `season`
  - `fit`
  - `pattern`
- `code`: mã ổn định.
- `label.vi`: nhãn tiếng Việt.
- `label.en`: nhãn tiếng Anh.
- `description.vi`, `description.en`.
- `sortOrder`: thứ tự hiển thị.
- `isActive`: đang dùng hay không.
- `createdBy`: admin tạo.

Index:

- Unique `{ type, code }`.

Lý do thiết kế:

- Không hard-code toàn bộ dropdown trong frontend.
- Admin có thể bật/tắt taxonomy.
- Metadata nhất quán giữa upload, filter, rule và báo cáo.

## 13. TryOnSession

Model `TryOnSession` lưu phiên thử đồ.

Các trường chính:

- `userId`: chủ sở hữu.
- `personImageUrl`: ảnh người.
- `resultImageUrl`: ảnh kết quả.
- `provider`: provider đã dùng, ví dụ `mock`, `lightx`, `mirrago`, `huggingface`, `gemini`.
- `status`: `pending`, `completed`, `failed`.
- `itemIds`: món đồ đã thử.
- `prompt`: prompt gửi provider nếu có.
- `note`: ghi chú kết quả.
- `error`: lỗi provider nếu có.
- `createdAt`, `updatedAt`.

Lý do thiết kế:

- Lưu lịch sử thử đồ để debug provider.
- Biết provider nào thường lỗi.
- Admin dashboard có thể thống kê lỗi AI/provider.

## 14. AuditLog

Model `AuditLog` lưu hành động quản trị.

Các trường chính:

- `actorId`: admin thực hiện.
- `actorRole`: role người thực hiện.
- `action`: hành động.
- `targetType`: loại đối tượng bị tác động.
- `targetId`: ID đối tượng.
- `metadata`: dữ liệu phụ.
- `createdAt`.

Lý do thiết kế:

- Admin thao tác khóa user, đổi role, đổi mật khẩu cần có log.
- Tăng tính nghiêm túc và an toàn cho đồ án.

## 15. Quan hệ dữ liệu

```text
User
 |-- WardrobeItem
 |-- Outfit
 |     |-- items -> WardrobeItem
 |
 |-- OutfitPlan
 |     |-- outfitSnapshot
 |
 |-- WearLog
 |     |-- outfitId -> Outfit
 |     |-- itemIds -> WardrobeItem
 |
 |-- WishlistItem
 |-- RecommendationFeedback
 |     |-- itemIds -> WardrobeItem
 |-- LookbookCollection
 |     |-- outfitIds -> Outfit
 |
 |-- StyleProfile
 |-- BodyProfile
 |-- TryOnSession

Admin/User
 |-- AuditLog

Taxonomy
 |-- dùng chung cho metadata/filter/rule
```

## 16. Quy ước metadata

Một số metadata được lưu dạng mã ổn định hoặc nhãn ngắn để dễ so sánh trong backend. Ví dụ:

- Category: `Tops`, `Bottoms`, `Outerwear`, `Shoes`.
- Occasion: `Hang ngay`, `Cong so`, `Di choi`, `Hen ho`, `Tiec tung`, `The thao`.
- Color family: `Trung tinh`, `Sang mau`, `Toi mau`, `Pastel`, `Noi bat`.

Frontend dùng mapping để hiển thị tiếng Việt có dấu:

- `Hang ngay` -> `Hằng ngày`.
- `Cong so` -> `Công sở`.
- `Hen ho` -> `Hẹn hò`.
- `Tiec tung` -> `Tiệc tùng`.
- `The thao` -> `Thể thao`.
- `Trung tinh` -> `Trung tính`.
- `Sang mau` -> `Sáng màu`.

Điều này giúp backend tránh lỗi so sánh do dấu tiếng Việt, còn giao diện vẫn thân thiện với người dùng.
