# Nhóm chức năng 6: Lịch mặc đồ

## 1. Mục tiêu chức năng

Chức năng **Lịch mặc đồ** giúp người dùng ghi lại hôm nay hoặc một ngày cụ thể họ đã mặc những món nào. Đây là chức năng rất thực tế vì một tủ đồ thông minh không chỉ biết user đang sở hữu gì, mà còn phải biết user đã thật sự dùng món nào, dùng bao nhiêu lần và món nào bị bỏ quên.

Module này giúp hệ thống trả lời các câu hỏi như:

- Hôm nay user đã mặc outfit nào?
- Món nào được mặc nhiều nhất?
- Món nào lâu chưa mặc?
- Món nào chưa từng được mặc?
- Dịp mặc nào xuất hiện nhiều nhất?
- Dữ liệu mặc đồ có thể hỗ trợ dọn tủ và gợi ý outfit tốt hơn không?

Chức năng này làm cho hệ thống vượt khỏi mức quản lý ảnh quần áo đơn thuần, tiến gần hơn đến một ứng dụng stylist cá nhân có ghi nhớ hành vi.

## 2. Phạm vi hiện tại

### 2.1 Đã có

Hệ thống hiện đã có:

- Trang `/wear-history` để ghi lịch sử mặc đồ.
- API tạo lịch sử mặc từ danh sách item được chọn.
- API tạo lịch sử mặc từ một outfit đã lưu.
- API lấy danh sách lịch sử mặc.
- API xoá một bản ghi lịch sử mặc.
- API thống kê lịch sử mặc.
- Cập nhật `last_worn_date` cho từng item sau khi ghi lịch sử mặc.
- Thống kê món mặc nhiều.
- Thống kê dịp mặc phổ biến.
- Phát hiện món chưa từng mặc.
- Phát hiện món lâu chưa mặc.
- Hiển thị các bản ghi gần đây.

### 2.2 Chưa phải trọng tâm

Các phần sau hiện chưa phải trọng tâm:

- Không có hệ thống nhắc lịch tự động.
- Không có calendar nội bộ.
- Không tự suy luận địa điểm hoặc thời tiết của ngày đã mặc.
- Khi xoá một wear log, hệ thống hiện chưa tính lại `last_worn_date` gần nhất của từng item.
- Chưa có biểu đồ calendar heatmap theo từng ngày.

## 3. Thiết kế tổng thể

Module được thiết kế theo hướng nhẹ và dễ hiểu:

1. User chọn ngày mặc.
2. User chọn dịp mặc.
3. User chọn điểm đánh giá cảm nhận.
4. User chọn một hoặc nhiều món đồ trong tủ.
5. User có thể nhập ghi chú.
6. Backend tạo một bản ghi `WearLog`.
7. Backend cập nhật `last_worn_date` cho các món được chọn.
8. Frontend tải lại thống kê và danh sách gần đây.

Ngoài cách ghi thủ công ở trang `Lịch mặc`, hệ thống còn cho phép ghi lịch sử mặc từ:

- Trang `Outfit`, sau khi AI gợi ý outfit.
- Trang `Lịch sử outfit`, khi user bấm `Đã mặc`.

Nhờ vậy, user không bị bắt buộc vào một màn hình duy nhất để ghi lịch sử mặc.

## 4. Các file liên quan

| Khu vực | File | Vai trò |
| --- | --- | --- |
| Backend model | `backend/src/models/WearLog.js` | Định nghĩa dữ liệu lịch sử mặc |
| Backend model | `backend/src/models/WardrobeItem.js` | Lưu item và trường `last_worn_date` |
| Backend model | `backend/src/models/Outfit.js` | Cho phép tạo WearLog từ outfit đã lưu |
| Backend controller | `backend/src/controllers/wearlog.controller.js` | Xử lý danh sách, thống kê, tạo và xoá WearLog |
| Backend route | `backend/src/routes/wearLog.routes.js` | Khai báo endpoint `/api/wear-logs` |
| Backend controller | `backend/src/controllers/recommendation.controller.js` | Tạo WearLog khi đánh dấu outfit đã mặc |
| Frontend page | `frontend/src/pages/WearHistory.jsx` | Trang chính của lịch mặc |
| Frontend page | `frontend/src/pages/Recommendation.jsx` | Có nút ghi outfit vừa gợi ý là đã mặc hôm nay |
| Frontend page | `frontend/src/pages/OutfitHistory.jsx` | Có nút đánh dấu outfit đã lưu là đã mặc |
| Frontend route | `frontend/src/App.jsx` | Khai báo route `/wear-history` |
| Frontend nav | `frontend/src/components/Navbar.jsx` | Mục sidebar `Lịch mặc` |

## 5. Mô hình dữ liệu

### 5.1 Collection `WearLog`

Model nằm tại `backend/src/models/WearLog.js`.

| Trường | Kiểu dữ liệu | Ý nghĩa |
| --- | --- | --- |
| `userId` | `String` | User sở hữu bản ghi lịch sử mặc |
| `outfitId` | `String` | Id outfit nếu bản ghi được tạo từ outfit đã lưu |
| `itemIds` | `ObjectId[]` tham chiếu `WardrobeItem` | Danh sách món đã mặc |
| `wornDate` | `Date` | Ngày mặc |
| `occasion` | `String` | Dịp mặc |
| `rating` | `Number` từ 1 đến 5 | Đánh giá cảm nhận của user |
| `notes` | `String`, tối đa 1000 ký tự | Ghi chú thêm |
| `createdAt` | `Date` | Ngày tạo bản ghi |

### 5.2 Trường `last_worn_date` trong `WardrobeItem`

Khi tạo wear log, backend cập nhật:

```js
last_worn_date: wornDate
```

cho toàn bộ món nằm trong `itemIds`.

Trường này giúp các module khác biết món nào vừa được mặc, món nào lâu chưa mặc hoặc món nào chưa từng mặc.

## 6. API liên quan

Các endpoint thuộc nhóm `/api/wear-logs`.

| Method | Endpoint | Chức năng |
| --- | --- | --- |
| `GET` | `/api/wear-logs` | Lấy danh sách lịch sử mặc |
| `GET` | `/api/wear-logs/stats` | Lấy thống kê lịch sử mặc |
| `POST` | `/api/wear-logs` | Tạo bản ghi lịch sử mặc |
| `DELETE` | `/api/wear-logs/:id` | Xoá một bản ghi lịch sử mặc |

Ngoài ra, module này còn nhận dữ liệu gián tiếp từ:

| Method | Endpoint | Vai trò |
| --- | --- | --- |
| `PUT` | `/api/recommendation/history/:id/worn` | Đánh dấu outfit đã lưu là đã mặc và tạo WearLog |

## 7. Luồng xử lý chi tiết

### 7.1 Tải dữ liệu trang lịch mặc

Khi mở trang `/wear-history`, frontend gọi đồng thời:

```http
GET /api/wardrobe?limit=48
GET /api/wear-logs
GET /api/wear-logs/stats
```

Mục đích:

- `/api/wardrobe` lấy danh sách item để user chọn món đã mặc.
- `/api/wear-logs` lấy các bản ghi gần đây.
- `/api/wear-logs/stats` lấy số liệu tổng hợp.

Frontend dùng dữ liệu này để render:

- Các ô thống kê đầu trang.
- Form ghi lịch sử mặc.
- Grid item có thể chọn.
- Danh sách gần đây.
- Danh sách món nên mặc lại.

### 7.2 Ghi lịch sử mặc thủ công

Frontend gửi:

```http
POST /api/wear-logs
```

Body mẫu:

```json
{
  "itemIds": ["id_ao", "id_quan"],
  "wornDate": "2026-07-29",
  "occasion": "Hang ngay",
  "rating": 4,
  "notes": "Mặc đi học, khá thoải mái."
}
```

Backend xử lý:

1. Nhận `itemIds`, `wornDate`, `occasion`, `rating`, `notes`.
2. Kiểm tra các item có thuộc user hiện tại không.
3. Nếu không có item hợp lệ, trả lỗi.
4. Tạo `WearLog`.
5. Cập nhật `last_worn_date` cho các item được chọn.
6. Populate `itemIds`.
7. Trả bản ghi vừa tạo về frontend.

### 7.3 Ghi lịch sử mặc từ outfit

Backend cũng hỗ trợ tạo wear log bằng `outfitId`.

Nếu request có `outfitId`, controller sẽ:

1. Tìm outfit theo `outfitId` và `userId`.
2. Lấy danh sách item từ outfit đó.
3. Tạo wear log dựa trên các item của outfit.
4. Cập nhật `last_worn_date`.

Điều này giúp trang `Outfit` hoặc `Lịch sử outfit` có thể ghi nhận mặc đồ mà không cần user chọn lại từng item.

### 7.4 Xoá lịch sử mặc

Frontend gọi:

```http
DELETE /api/wear-logs/:id
```

Backend xoá bản ghi theo `_id` và `userId`.

Lưu ý hiện tại: thao tác xoá wear log chưa tính lại `last_worn_date` của item. Nếu đây là yêu cầu nghiệp vụ nghiêm ngặt hơn trong tương lai, có thể bổ sung bước tìm wear log gần nhất còn lại của từng item để cập nhật lại.

## 8. Logic thống kê

Hàm `getWearLogStats` trong `backend/src/controllers/wearlog.controller.js` trả về các nhóm dữ liệu sau.

### 8.1 Tổng số lượt đã ghi

Đếm tổng số document `WearLog` của user hiện tại.

### 8.2 Món mặc nhiều

Backend dùng aggregation:

1. `$unwind` trường `itemIds`.
2. `$group` theo từng item.
3. Đếm số lần xuất hiện.
4. Lấy lần mặc gần nhất.
5. Sort theo số lần mặc giảm dần.
6. Giới hạn 8 món.

Kết quả sau đó được map với dữ liệu `WardrobeItem` để frontend có ảnh và metadata.

### 8.3 Dịp mặc phổ biến

Backend group theo `occasion`, đếm số lần xuất hiện và lấy tối đa 6 dịp phổ biến.

### 8.4 Món chưa từng mặc

Backend lấy danh sách wardrobe item và kiểm tra:

- Item không có `last_worn_date`.
- Item không nằm trong tập item đã từng xuất hiện trong wear log.

Danh sách này được giới hạn 12 món để giao diện không bị quá tải.

### 8.5 Món lâu chưa mặc

Backend xem item là lâu chưa mặc khi:

- Không có `last_worn_date`, hoặc
- `last_worn_date` cũ hơn 30 ngày.

Kết quả được sort theo số ngày chưa mặc giảm dần và giới hạn 12 món.

## 9. Giao diện người dùng

Trang chính là `frontend/src/pages/WearHistory.jsx`.

Các thành phần chính:

- Header `Hôm nay bạn mặc gì?`.
- Các thẻ thống kê:
  - Lượt đã ghi.
  - Món mặc nhiều.
  - Lâu chưa mặc.
  - Chưa từng mặc.
- Form ghi lịch sử:
  - Ngày mặc.
  - Dịp mặc.
  - Điểm đánh giá.
  - Ghi chú.
  - Danh sách item để chọn.
- Cột bên phải:
  - Bản ghi gần đây.
  - Món nên mặc lại.

Các item trong form được chọn bằng click. Khi chọn, frontend lưu id vào `selectedIds`. Khi gửi thành công, frontend xoá lựa chọn hiện tại và tải lại dữ liệu.

## 10. Biểu đồ tuần tự PlantUML

### 10.1 Ghi lịch sử mặc thủ công

```plantuml
@startuml
actor User
participant "WearHistory.jsx" as FE
participant "wearLog.routes.js" as Route
participant "wearlog.controller.js" as Controller
database "WardrobeItem" as ItemDB
database "WearLog" as WearLogDB

User -> FE: Chọn ngày, dịp, item và bấm "Ghi đã mặc"
FE -> Route: POST /api/wear-logs
Route -> Controller: createWearLog(req, res)
Controller -> ItemDB: Tìm item theo itemIds + userId
ItemDB --> Controller: Danh sách item hợp lệ
Controller -> WearLogDB: Tạo WearLog
WearLogDB --> Controller: WearLog đã tạo
Controller -> ItemDB: Cập nhật last_worn_date
Controller --> FE: 201 { message, log }
FE -> Route: GET /api/wear-logs và /api/wear-logs/stats
Route --> FE: Dữ liệu mới
FE --> User: Hiển thị thống kê đã cập nhật
@enduml
```

### 10.2 Đánh dấu outfit đã mặc từ lịch sử outfit

```plantuml
@startuml
actor User
participant "OutfitHistory.jsx" as FE
participant "recommendation.controller.js" as Recommendation
database "Outfit" as OutfitDB
database "WardrobeItem" as ItemDB
database "WearLog" as WearLogDB

User -> FE: Bấm "Đã mặc"
FE -> Recommendation: PUT /api/recommendation/history/:id/worn
Recommendation -> OutfitDB: Tìm outfit theo _id + userId
OutfitDB --> Recommendation: Outfit hợp lệ
Recommendation -> OutfitDB: Cập nhật wornDate
Recommendation -> ItemDB: Cập nhật last_worn_date
Recommendation -> WearLogDB: Tạo WearLog
WearLogDB --> Recommendation: WearLog đã tạo
Recommendation --> FE: Outfit đã cập nhật
FE --> User: Hiển thị trạng thái đã mặc
@enduml
```

## 11. Liên kết với các chức năng khác

| Chức năng | Cách liên kết |
| --- | --- |
| `Stylist AI` | Sau khi gợi ý outfit, user có thể bấm `Mặc hôm nay` |
| `Lịch sử outfit` | Outfit đã lưu có thể được đánh dấu đã mặc |
| `Dọn tủ` | Dữ liệu `last_worn_date` giúp phát hiện món lâu chưa mặc |
| `Báo cáo tủ đồ` | Thống kê tần suất mặc và món chưa từng mặc |
| `Insight cá nhân` | Có thể dùng dữ liệu mặc để đưa ra nhận xét về thói quen |
| `Gợi ý outfit` | Điểm độ mới và lịch sử mặc giúp tránh gợi ý lặp lại |

## 12. Tình huống cần test

Các tình huống nên kiểm tra:

1. Mở `/wear-history` khi đã đăng nhập.
2. Chọn một hoặc nhiều món và bấm `Ghi đã mặc`.
3. Không chọn món nào rồi bấm ghi, frontend phải báo cần chọn item.
4. Sau khi ghi, bản ghi xuất hiện trong phần `Gần đây`.
5. Sau khi ghi, thống kê `Lượt đã ghi` tăng.
6. Sau khi ghi, item được cập nhật `last_worn_date`.
7. Xoá một bản ghi gần đây.
8. Ghi outfit từ trang `Outfit` bằng nút `Mặc hôm nay`.
9. Đánh dấu outfit đã mặc từ trang `Lịch sử outfit`.
10. User khác không nhìn thấy wear log của user hiện tại.

## 13. Ghi chú thiết kế

Module này được thiết kế nhẹ nhưng có giá trị cao cho đồ án:

- Không cần AI nặng.
- Không cần microservice.
- Không cần job chạy nền.
- Dữ liệu rất hữu ích cho nhiều module khác.
- Dễ giải thích khi bảo vệ đồ án vì có nghiệp vụ rõ ràng.

Về mặt sản phẩm, `Lịch mặc đồ` làm cho app có cảm giác thật sự theo dõi thói quen cá nhân, không chỉ là nơi upload ảnh quần áo. Đây là nền tảng quan trọng để các chức năng như dọn tủ thông minh, báo cáo cá nhân, wishlist và gợi ý outfit hoạt động thuyết phục hơn.
