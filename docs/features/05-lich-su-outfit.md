# Nhóm chức năng 5: Lịch sử outfit

## 1. Mục tiêu chức năng

Chức năng **Lịch sử outfit** dùng để lưu lại các bộ trang phục đã được hệ thống gợi ý hoặc người dùng thấy phù hợp. Đây là lớp dữ liệu trung gian giữa chức năng gợi ý outfit và các chức năng phân tích hành vi mặc đồ sau này.

Trong luồng sử dụng thực tế, người dùng thường không chỉ cần AI gợi ý một lần rồi bỏ qua. Họ cần:

- Lưu lại outfit đẹp để xem lại.
- Đánh dấu outfit yêu thích.
- Đánh dấu outfit đã mặc.
- Xoá các outfit không còn cần thiết.
- Dùng outfit đã lưu làm dữ liệu cho lịch mặc, lookbook và báo cáo cá nhân.

Vì vậy, lịch sử outfit không chỉ là màn hình hiển thị lại kết quả. Nó đóng vai trò là kho lưu các bộ phối đồ đã qua bước chọn lọc.

## 2. Phạm vi hiện tại

### 2.1 Đã có

Hệ thống hiện đã có các năng lực chính sau:

- Lưu outfit từ trang `Outfit` sau khi hệ thống tạo gợi ý.
- Tải danh sách outfit đã lưu của user hiện tại.
- Đánh dấu outfit là yêu thích hoặc bỏ yêu thích.
- Đánh dấu outfit đã mặc.
- Khi đánh dấu đã mặc, hệ thống đồng thời tạo bản ghi trong `WearLog`.
- Khi đánh dấu đã mặc, hệ thống cập nhật `last_worn_date` cho từng món đồ trong outfit.
- Xoá outfit khỏi lịch sử.
- Hiển thị outfit đã lưu trên trang riêng `/outfit-history`.

### 2.2 Chưa phải trọng tâm

Các phần sau chưa phải trọng tâm của module này:

- Không phải nơi tạo outfit mới. Việc tạo outfit nằm ở module `Stylist AI`.
- Không phải nơi phân tích tần suất mặc sâu. Phần đó thuộc module `Lịch mặc đồ` và `Báo cáo`.
- Không phải album thời trang. Phần gom outfit thành album nằm ở module `Lookbook`.
- Khi xoá một outfit khỏi lịch sử, hệ thống hiện chỉ xoá bản ghi outfit, không tự xoá các wear log đã từng sinh ra từ outfit đó.

## 3. Thiết kế tổng thể

Module này được thiết kế theo luồng đơn giản:

1. User tạo gợi ý outfit ở trang `Outfit`.
2. User bấm `Lưu outfit`.
3. Frontend gửi danh sách item của outfit lên backend.
4. Backend kiểm tra các item có thuộc về user hiện tại hay không.
5. Backend lưu outfit vào collection `Outfit`.
6. User có thể mở trang `Lịch sử outfit` để xem, yêu thích, đánh dấu đã mặc hoặc xoá.

Điểm quan trọng trong thiết kế là backend luôn kiểm tra quyền sở hữu món đồ trước khi lưu outfit. Điều này tránh trường hợp user gửi id món đồ của user khác vào request.

## 4. Các file liên quan

| Khu vực | File | Vai trò |
| --- | --- | --- |
| Backend model | `backend/src/models/Outfit.js` | Định nghĩa dữ liệu outfit đã lưu |
| Backend model | `backend/src/models/WearLog.js` | Lưu lịch sử mặc khi outfit được đánh dấu đã mặc |
| Backend model | `backend/src/models/WardrobeItem.js` | Lưu món đồ, có trường `last_worn_date` |
| Backend controller | `backend/src/controllers/recommendation.controller.js` | Xử lý lưu outfit, tải lịch sử, yêu thích, đánh dấu đã mặc, xoá |
| Backend route | `backend/src/routes/recommendation.routes.js` | Khai báo endpoint cho lịch sử outfit |
| Frontend page | `frontend/src/pages/Recommendation.jsx` | Nơi tạo outfit và gọi lưu outfit |
| Frontend page | `frontend/src/pages/OutfitHistory.jsx` | Trang xem lịch sử outfit |
| Frontend route | `frontend/src/App.jsx` | Khai báo route `/outfit-history` |

## 5. Mô hình dữ liệu

### 5.1 Collection `Outfit`

Model nằm tại `backend/src/models/Outfit.js`.

| Trường | Kiểu dữ liệu | Ý nghĩa |
| --- | --- | --- |
| `userId` | `String` | Id user sở hữu outfit |
| `items` | `ObjectId[]` tham chiếu `WardrobeItem` | Danh sách món đồ tạo thành outfit |
| `occasion` | `String` | Dịp mặc, ví dụ `Hang ngay`, `Cong so`, `Hen ho` |
| `source` | `groq`, `fallback`, `scoring` | Nguồn tạo outfit |
| `explanation` | `String` | Lý do hệ thống gợi ý outfit |
| `scores.colorScore` | `Number` | Điểm màu sắc |
| `scores.occasionScore` | `Number` | Điểm phù hợp dịp |
| `scores.weatherScore` | `Number` | Điểm phù hợp thời tiết |
| `scores.recencyScore` | `Number` | Điểm dựa trên độ mới hoặc tần suất mặc |
| `scores.fengShuiScore` | `Number` | Điểm phong thuỷ nếu bật chế độ phong thuỷ |
| `scores.totalScore` | `Number` | Tổng điểm outfit |
| `isFavorite` | `Boolean` | Outfit có được đánh dấu yêu thích không |
| `wornDate` | `Date` | Ngày đã mặc outfit, nếu có |
| `createdAt` | `Date` | Ngày tạo outfit |
| `updatedAt` | `Date` | Ngày cập nhật outfit |

Model có hook `pre('save')` để tự cập nhật `updatedAt` mỗi lần outfit được lưu lại.

### 5.2 Quan hệ với `WardrobeItem`

Mỗi outfit lưu danh sách `items` là các `_id` của `WardrobeItem`. Khi lấy lịch sử, backend populate danh sách này để frontend có thể hiển thị ảnh, category, style, màu và các metadata khác.

### 5.3 Quan hệ với `WearLog`

Khi user bấm `Đã mặc` trong lịch sử outfit, hệ thống không chỉ cập nhật `wornDate` của outfit mà còn tạo thêm một bản ghi `WearLog`. Nhờ đó:

- Trang `Lịch mặc` biết outfit này đã được mặc.
- Báo cáo cá nhân biết món nào mặc nhiều.
- Dọn tủ có thể biết món nào lâu chưa mặc.
- Gợi ý outfit có thêm dữ liệu về độ mới và tần suất sử dụng.

## 6. API liên quan

Các endpoint thuộc nhóm `/api/recommendation`.

| Method | Endpoint | Chức năng |
| --- | --- | --- |
| `POST` | `/api/recommendation/save` | Lưu outfit mới |
| `GET` | `/api/recommendation/history` | Lấy danh sách outfit đã lưu |
| `PUT` | `/api/recommendation/history/:id/favorite` | Bật hoặc tắt yêu thích |
| `PUT` | `/api/recommendation/history/:id/worn` | Đánh dấu outfit đã mặc |
| `DELETE` | `/api/recommendation/history/:id` | Xoá outfit khỏi lịch sử |

Các API này đều cần xác thực vì controller sử dụng `req.user._id` để lọc dữ liệu theo user hiện tại.

## 7. Luồng xử lý chi tiết

### 7.1 Lưu outfit

Frontend gọi `POST /api/recommendation/save` với dữ liệu:

```json
{
  "itemIds": ["id_ao", "id_quan"],
  "occasion": "Hen ho",
  "source": "scoring",
  "explanation": "Lý do gợi ý outfit",
  "scores": {
    "colorScore": 90,
    "occasionScore": 80,
    "weatherScore": 85,
    "recencyScore": 90,
    "fengShuiScore": 50,
    "totalScore": 85
  },
  "isFavorite": true
}
```

Backend xử lý:

1. Kiểm tra `itemIds` có tồn tại và có ít nhất 2 món.
2. Tìm các món trong `WardrobeItem` theo `_id` và `userId`.
3. Nếu số món tìm được nhỏ hơn 2, trả lỗi outfit không hợp lệ.
4. Tạo document `Outfit`.
5. Populate `items`.
6. Trả về outfit đã lưu.

Điểm đáng chú ý: backend không tin hoàn toàn vào dữ liệu từ frontend. Dù frontend gửi item id, backend vẫn kiểm tra các item đó có thuộc về user hiện tại hay không.

### 7.2 Tải lịch sử outfit

Frontend gọi `GET /api/recommendation/history`.

Backend xử lý:

1. Tìm `Outfit` theo `userId`.
2. Populate `items`.
3. Sắp xếp theo `createdAt` giảm dần.
4. Giới hạn 50 outfit gần nhất.
5. Chuyển đổi qua hàm public response để frontend dễ hiển thị.

Trang `OutfitHistory.jsx` sau đó render danh sách outfit theo dạng card.

### 7.3 Đánh dấu yêu thích

Frontend gọi:

```http
PUT /api/recommendation/history/:id/favorite
```

Body:

```json
{
  "isFavorite": true
}
```

Backend tìm outfit theo `_id` và `userId`, sau đó cập nhật `isFavorite`. Nếu frontend không gửi rõ giá trị, controller có thể đảo trạng thái hiện tại.

### 7.4 Đánh dấu đã mặc

Frontend gọi:

```http
PUT /api/recommendation/history/:id/worn
```

Backend xử lý:

1. Tìm outfit thuộc user hiện tại.
2. Lấy `wornDate` từ body nếu có, nếu không thì dùng thời điểm hiện tại.
3. Gán `wornDate` cho outfit.
4. Cập nhật `last_worn_date` cho toàn bộ item trong outfit.
5. Tạo thêm bản ghi `WearLog`.
6. Trả outfit đã cập nhật về frontend.

Đây là điểm nối quan trọng giữa `Lịch sử outfit` và `Lịch mặc đồ`.

### 7.5 Xoá outfit

Frontend gọi:

```http
DELETE /api/recommendation/history/:id
```

Backend xoá outfit theo `_id` và `userId`.

Hiện tại thao tác này chỉ xoá bản ghi outfit đã lưu, không xoá các bản ghi `WearLog` đã tạo trước đó. Cách này hợp lý vì lịch sử mặc là dữ liệu hành vi đã xảy ra, không nên tự mất chỉ vì user xoá outfit khỏi danh sách lưu.

## 8. Giao diện người dùng

Trang frontend chính là `frontend/src/pages/OutfitHistory.jsx`.

Các thành phần chính:

- Header giới thiệu `Lịch sử outfit`.
- Empty state khi chưa có outfit nào.
- Danh sách card outfit.
- Mỗi card hiển thị:
  - Dịp mặc.
  - Tổng điểm.
  - Trạng thái đã mặc nếu có `wornDate`.
  - Ảnh các món trong outfit.
  - Lý do gợi ý.
  - Nút yêu thích.
  - Nút `Đã mặc`.
  - Nút `Xoá`.

Trang này có kiểm tra đăng nhập. Nếu chưa đăng nhập, user được chuyển về `/login`. Nếu user chưa hoàn tất onboarding, user được chuyển về `/onboarding`.

## 9. Biểu đồ tuần tự PlantUML

### 9.1 Lưu outfit từ trang gợi ý

```plantuml
@startuml
actor User
participant "Recommendation.jsx" as FE
participant "recommendation.routes.js" as Route
participant "recommendation.controller.js" as Controller
database "WardrobeItem" as ItemDB
database "Outfit" as OutfitDB

User -> FE: Bấm "Lưu outfit"
FE -> Route: POST /api/recommendation/save
Route -> Controller: saveRecommendation(req, res)
Controller -> ItemDB: Tìm item theo itemIds + userId
ItemDB --> Controller: Danh sách item hợp lệ
Controller -> OutfitDB: Tạo Outfit
OutfitDB --> Controller: Outfit đã lưu
Controller -> OutfitDB: Populate items
OutfitDB --> Controller: Outfit public response
Controller --> FE: 201 { message, outfit }
FE --> User: Hiển thị thông báo đã lưu
@enduml
```

### 9.2 Đánh dấu outfit đã mặc

```plantuml
@startuml
actor User
participant "OutfitHistory.jsx" as FE
participant "recommendation.controller.js" as Controller
database "Outfit" as OutfitDB
database "WardrobeItem" as ItemDB
database "WearLog" as WearLogDB

User -> FE: Bấm "Đã mặc"
FE -> Controller: PUT /api/recommendation/history/:id/worn
Controller -> OutfitDB: Tìm Outfit theo _id + userId
OutfitDB --> Controller: Outfit hợp lệ
Controller -> OutfitDB: Cập nhật wornDate
Controller -> ItemDB: Cập nhật last_worn_date cho item trong outfit
Controller -> WearLogDB: Tạo WearLog từ outfit
WearLogDB --> Controller: WearLog đã tạo
Controller --> FE: Outfit đã cập nhật
FE --> User: Cập nhật trạng thái đã mặc
@enduml
```

## 10. Liên kết với các chức năng khác

| Chức năng | Cách liên kết |
| --- | --- |
| `Stylist AI` | Tạo outfit và gửi dữ liệu để lưu |
| `Lịch mặc đồ` | Nhận dữ liệu khi outfit được đánh dấu đã mặc |
| `Lookbook` | Dùng outfit đã lưu để thêm vào album |
| `Báo cáo tủ đồ` | Có thể dùng outfit đã lưu và wornDate để đánh giá hành vi |
| `Dọn tủ` | Dữ liệu mặc đồ giúp phát hiện món ít dùng |

## 11. Tình huống cần test

Các tình huống nên kiểm tra khi test module này:

1. Tạo outfit ở trang `Outfit`, bấm `Lưu outfit`, sau đó mở `/outfit-history`.
2. Lưu outfit có đủ áo và quần.
3. Lưu outfit thiếu item, backend phải trả lỗi.
4. Bấm yêu thích và bỏ yêu thích.
5. Bấm `Đã mặc`, sau đó kiểm tra trang `Lịch mặc`.
6. Bấm xoá outfit, outfit biến mất khỏi danh sách.
7. Đăng xuất rồi truy cập `/outfit-history`, hệ thống phải chuyển về trang đăng nhập.
8. User A không được nhìn thấy outfit của user B.

## 12. Ghi chú thiết kế

Thiết kế hiện tại phù hợp với kiến trúc monolith nhẹ của project:

- Không dùng queue.
- Không dùng microservice.
- Không cần realtime.
- Không cần lưu lịch sử outfit quá phức tạp.
- Dữ liệu được lưu trong MongoDB và lọc theo `userId`.

Module này đủ đơn giản để dễ bảo trì nhưng vẫn tạo nền cho các chức năng lớn hơn như lịch mặc, lookbook, báo cáo cá nhân và dọn tủ thông minh.
