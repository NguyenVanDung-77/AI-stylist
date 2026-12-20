# 12. Kế hoạch outfit

## 1. Mục tiêu chức năng

Kế hoạch outfit cho phép người dùng lên lịch mặc đồ cho một thời điểm trong tương lai. Thay vì chỉ gợi ý outfit cho hiện tại, hệ thống cho phép user nhập thời gian, dịp mặc và ngữ cảnh, sau đó tạo sẵn outfit dựa trên:

- Tủ đồ hiện có.
- Dịp mặc.
- Ngữ cảnh tuỳ chỉnh.
- Dự báo thời tiết tại thời điểm mục tiêu.
- Tuỳ chọn phong thuỷ nếu user bật.

Chức năng này giải quyết nhu cầu thực tế: người dùng có thể chuẩn bị outfit cho buổi hẹn, họp lớp, công sở, tiệc hoặc chuyến đi trước vài giờ hoặc vài ngày. Khi mở lại trang, hệ thống có thể cập nhật dự báo nếu dữ liệu đã cũ hơn 1 giờ để outfit sát với thời tiết hơn.

Project không tự gửi thông báo đến người dùng. Thay vào đó, mỗi kế hoạch có link “Google Calendar”. Khi bấm vào, hệ thống mở trang tạo sự kiện của Google Calendar với thông tin đã điền sẵn. Người dùng có thể chỉnh lại trong Google Calendar và để Google Calendar nhắc lịch. Cách này giúp web nhẹ hơn, không cần tích hợp OAuth Calendar hoặc hệ thống notification riêng.

## 2. Phạm vi hiện tại

Kế hoạch outfit hiện hỗ trợ:

- Tạo kế hoạch cho thời điểm tương lai.
- Nhập tên kế hoạch.
- Chọn ngày giờ mặc.
- Chọn dịp nhanh bằng chip.
- Nhập dịp tuỳ chỉnh.
- Bật hoặc tắt gợi ý phong thuỷ.
- Chọn mục tiêu phong thuỷ khi bật chế độ phong thuỷ.
- Lấy dự báo thời tiết gần thời điểm mặc.
- Tạo outfit snapshot từ module gợi ý outfit.
- Lưu kế hoạch vào database.
- Tự kiểm tra và cập nhật lại dự báo nếu kế hoạch đã đến thời điểm cần refresh.
- Cập nhật thủ công từng kế hoạch.
- Xoá kế hoạch.
- Tạo link Google Calendar.
- Hiển thị đồng hồ đếm ngược đến thời điểm mặc.

Kế hoạch outfit hiện chưa có:

- Đồng bộ hai chiều với Google Calendar.
- Nhận webhook từ Google Calendar.
- Push notification trong web.
- Gửi email nhắc lịch.
- Lặp lịch định kỳ.
- Chỉnh sửa trực tiếp kế hoạch đã tạo, ngoài thao tác cập nhật dự báo/outfit và xoá.

## 3. Các file liên quan

### Backend

- `backend/src/models/OutfitPlan.js`
  - Định nghĩa dữ liệu kế hoạch outfit.
  - Lưu user, tiêu đề, dịp mặc, thời gian, địa điểm, thời tiết, outfit snapshot và trạng thái refresh.

- `backend/src/controllers/outfitPlan.controller.js`
  - Chứa toàn bộ nghiệp vụ tạo, lấy danh sách, cập nhật và xoá kế hoạch.
  - Gọi weather service.
  - Gọi lại logic gợi ý outfit.
  - Tạo link Google Calendar.

- `backend/src/controllers/recommendation.controller.js`
  - Cung cấp hàm `generateRecommendationPayload`.
  - Đây là lõi tạo outfit được kế hoạch tái sử dụng.

- `backend/src/services/weatherClient.js`
  - Cung cấp hàm `fetchForecastWeather`.
  - Dùng để lấy dự báo thời tiết theo thời điểm mục tiêu.

- `backend/src/routes/recommendation.routes.js`
  - Khai báo các route kế hoạch:
    - `GET /api/recommendation/plans`
    - `POST /api/recommendation/plans`
    - `POST /api/recommendation/plans/:id/refresh`
    - `DELETE /api/recommendation/plans/:id`

- `backend/server.js`
  - Mount route recommendation dưới `/api/recommendation`.
  - Các route này đi qua middleware xác thực.

### Frontend

- `frontend/src/pages/OutfitPlanner.jsx`
  - Trang giao diện chính của chức năng Kế hoạch outfit.
  - Cho user tạo kế hoạch, xem kế hoạch, cập nhật, xoá và mở Google Calendar.

- `frontend/src/context/WeatherContext.jsx`
  - Cung cấp thông tin vị trí/thời tiết hiện tại để gửi location khi tạo kế hoạch.

- `frontend/src/i18n/I18nContext.jsx`
  - Cung cấp nhãn dịp mặc từ danh sách `occasions`.

- `frontend/src/App.jsx`
  - Chứa điều hướng sidebar đến trang Kế hoạch.

- `frontend/src/App.jsx`
  - Khai báo route frontend đến trang Kế hoạch.

## 4. Mô hình dữ liệu

File: `backend/src/models/OutfitPlan.js`

Các trường chính:

| Trường | Ý nghĩa |
| --- | --- |
| `userId` | User sở hữu kế hoạch |
| `title` | Tên kế hoạch do user nhập hoặc hệ thống tự tạo |
| `occasion` | Dịp mặc dạng mã nội bộ, ví dụ `Hang ngay`, `Hen ho`, `Di choi` |
| `customOccasion` | Dịp mặc/ngữ cảnh do user nhập tự do |
| `scheduledAt` | Ngày giờ mục tiêu cần mặc |
| `location` | Địa điểm dùng để lấy dự báo thời tiết |
| `weather` | Snapshot thời tiết tại thời điểm tạo hoặc refresh |
| `outfitSnapshot` | Outfit được gợi ý tại thời điểm tạo hoặc refresh |
| `source` | Nguồn tạo outfit, ví dụ scoring hoặc AI nếu module recommendation trả về |
| `fengShui` | Thông tin phong thuỷ nếu user bật |
| `lastWeatherRefreshAt` | Lần gần nhất cập nhật dự báo |
| `nextWeatherRefreshAt` | Mốc tiếp theo nên cập nhật dự báo |
| `status` | Trạng thái kế hoạch: `active`, `completed`, `cancelled` |

Kế hoạch lưu `outfitSnapshot` thay vì chỉ lưu id outfit. Cách này giúp kế hoạch vẫn có dữ liệu hiển thị ổn định tại thời điểm tạo. Khi user bấm cập nhật hoặc backend tự refresh, snapshot có thể được tạo lại từ dữ liệu tủ đồ mới nhất.

## 5. API

### 5.1. Lấy danh sách kế hoạch

```http
GET /api/recommendation/plans
Authorization: Bearer <access_token>
```

Backend lấy tất cả kế hoạch `active` của user đang đăng nhập, sắp xếp theo `scheduledAt` tăng dần. Trong lúc lấy danh sách, backend kiểm tra từng kế hoạch xem đã đến lúc cần refresh dự báo chưa.

Response:

```json
{
  "plans": []
}
```

### 5.2. Tạo kế hoạch

```http
POST /api/recommendation/plans
Authorization: Bearer <access_token>
Content-Type: application/json
```

Body:

```json
{
  "title": "Họp lớp cuối tuần",
  "occasion": "Hen ho",
  "customOccasion": "Gặp bạn cấp ba",
  "scheduledAt": "2026-07-31T13:00:00.000Z",
  "location": {
    "label": "Quy Nhơn",
    "city": "Quy Nhon,VN",
    "lat": 13.7563,
    "lon": 109.2297
  },
  "useFengShui": true,
  "fengShuiGoal": "can_bang"
}
```

Validation hiện tại:

- `scheduledAt` là bắt buộc.
- `scheduledAt` phải là ngày hợp lệ.
- `scheduledAt` phải nằm trong tương lai.
- Outfit phải có ít nhất phần trên hoặc phần dưới. Nếu không tạo được outfit snapshot, backend trả lỗi 400.

Response thành công:

```json
{
  "message": "Đã tạo kế hoạch outfit.",
  "plan": {}
}
```

### 5.3. Cập nhật dự báo và outfit

```http
POST /api/recommendation/plans/:id/refresh
Authorization: Bearer <access_token>
```

API này ép backend gọi lại forecast và tạo lại outfit snapshot cho kế hoạch.

Response:

```json
{
  "message": "Đã cập nhật dự báo và outfit.",
  "plan": {}
}
```

### 5.4. Xoá kế hoạch

```http
DELETE /api/recommendation/plans/:id
Authorization: Bearer <access_token>
```

Response:

```json
{
  "message": "Đã xoá kế hoạch."
}
```

## 6. Luồng tạo kế hoạch

File chính: `backend/src/controllers/outfitPlan.controller.js`

Hàm chính: `createPlan(req, res)`

Luồng xử lý:

1. Nhận `title`, `occasion`, `customOccasion`, `scheduledAt`, `location`, `useFengShui`, `fengShuiGoal`.
2. Kiểm tra `scheduledAt` hợp lệ và nằm trong tương lai.
3. Gọi `buildPlannedSuggestion`.
4. Trong `buildPlannedSuggestion`:
   - Gọi `fetchForecastWeather` với `targetAt`.
   - Gọi `generateRecommendationPayload` với:
     - userId.
     - occasion.
     - customOccasion.
     - weather override từ forecast.
     - thông tin phong thuỷ nếu bật.
5. Chuyển outfit từ recommendation thành snapshot bằng `snapshotOutfit`.
6. Kiểm tra snapshot có nội dung bằng `requireOutfitSnapshot`.
7. Tạo document `OutfitPlan`.
8. Tính `nextWeatherRefreshAt`.
9. Trả kế hoạch kèm `calendarUrl`.

## 7. Cơ chế cập nhật thời tiết

Kế hoạch outfit có hai kiểu cập nhật:

### 7.1. Tự cập nhật khi lấy danh sách

Khi frontend gọi `GET /api/recommendation/plans`, backend duyệt qua các kế hoạch active. Nếu kế hoạch đã đến thời điểm cần refresh, backend tự gọi lại dự báo và tạo lại outfit snapshot.

Điều kiện bỏ qua refresh:

- Kế hoạch không còn `active`.
- Thời điểm mặc đã qua.
- Chưa đến `nextWeatherRefreshAt`.

### 7.2. Cập nhật thủ công

User có thể bấm nút cập nhật trên từng kế hoạch. Khi đó frontend gọi:

```http
POST /api/recommendation/plans/:id/refresh
```

Lúc này backend refresh bắt buộc, không chờ đủ 1 giờ.

## 8. Google Calendar

Project không gọi Google Calendar API. Backend chỉ tạo một URL dạng:

```text
https://calendar.google.com/calendar/render?action=TEMPLATE&...
```

URL này chứa sẵn:

- Tên sự kiện.
- Thời gian bắt đầu.
- Thời gian kết thúc.
- Địa điểm.
- Mô tả kế hoạch outfit.
- Thời tiết.
- Các món được gợi ý.
- Lý do gợi ý.

Khi user bấm “Google Calendar”, trình duyệt mở Google Calendar. User có thể chỉnh thêm reminder, khách mời, mô tả hoặc thời lượng rồi lưu. Web không cần lưu token Google và không cần quyền truy cập lịch cá nhân.

## 9. Thiết kế frontend

File chính: `frontend/src/pages/OutfitPlanner.jsx`

Trang Kế hoạch được chia thành các vùng:

1. Header
   - Nhãn “Kế hoạch outfit”.
   - Tiêu đề “Lên lịch mặc đẹp theo thời tiết”.
   - Mô tả cơ chế dự báo và tự cập nhật.
   - Nút làm mới.

2. Form tạo kế hoạch
   - Tên kế hoạch.
   - Ngày giờ mặc.
   - Dịp tuỳ chỉnh.
   - Chip dịp nhanh.
   - Tuỳ chọn phong thuỷ.
   - Nút tạo kế hoạch.

3. Danh sách kế hoạch
   - Mỗi kế hoạch là một card.
   - Hiển thị dịp, tên kế hoạch, countdown, thời gian, thời tiết.
   - Có nút Google Calendar, cập nhật và xoá.

4. Outfit gợi ý
   - Hiển thị phần trên, phần dưới, giày nếu có.
   - Mỗi item dùng ảnh và metadata snapshot.

5. Lý do gợi ý
   - Hiển thị explanation từ recommendation.
   - Hiển thị điểm tổng, điểm thời tiết và điểm phong thuỷ nếu có.

Frontend cũng có interval:

- Cập nhật đồng hồ đếm ngược mỗi giây.
- Gọi lại danh sách kế hoạch mỗi giờ để backend có cơ hội refresh dự báo.

## 10. Biểu đồ tuần tự: tạo kế hoạch

```plantuml
@startuml
actor User as U
participant "OutfitPlanner.jsx" as FE
participant "POST /api/recommendation/plans" as API
participant "outfitPlan.controller.js" as Plan
participant "weatherClient.js" as Weather
participant "recommendation.controller.js" as Rec
database "MongoDB" as DB

U -> FE: Nhập tên, thời gian, dịp mặc
U -> FE: Bấm Tạo kế hoạch
FE -> API: POST /plans\nscheduledAt, occasion, location
API -> Plan: createPlan(req, res)
Plan -> Plan: Kiểm tra thời gian hợp lệ và nằm trong tương lai
Plan -> Weather: fetchForecastWeather(targetAt, location)
Weather --> Plan: Dự báo thời tiết
Plan -> Rec: generateRecommendationPayload(weatherOverride, occasion)
Rec --> Plan: Outfit gợi ý, điểm số, giải thích
Plan -> Plan: Tạo outfitSnapshot
Plan -> DB: Lưu OutfitPlan
DB --> Plan: Plan đã lưu
Plan -> Plan: Tạo calendarUrl
Plan --> API: message, plan
API --> FE: Kế hoạch mới
FE -> U: Hiển thị kế hoạch và countdown
@enduml
```

## 11. Biểu đồ tuần tự: tự cập nhật dự báo

```plantuml
@startuml
actor User as U
participant "OutfitPlanner.jsx" as FE
participant "GET /api/recommendation/plans" as API
participant "outfitPlan.controller.js" as Plan
participant "weatherClient.js" as Weather
participant "recommendation.controller.js" as Rec
database "MongoDB" as DB

U -> FE: Mở lại trang Kế hoạch
FE -> API: GET /plans
API -> Plan: getPlans(req, res)
Plan -> DB: Lấy kế hoạch active của user
DB --> Plan: Danh sách kế hoạch
loop từng kế hoạch
  Plan -> Plan: refreshPlanIfNeeded(plan)
  alt Đã đến nextWeatherRefreshAt
    Plan -> Weather: Lấy forecast mới
    Weather --> Plan: Weather mới
    Plan -> Rec: Tạo lại outfit theo weather mới
    Rec --> Plan: Outfit mới
    Plan -> DB: Lưu weather và outfitSnapshot mới
  else Chưa cần cập nhật
    Plan -> Plan: Giữ nguyên snapshot
  end
end
Plan --> API: plans kèm calendarUrl
API --> FE: Danh sách kế hoạch
FE -> U: Hiển thị dữ liệu mới nhất
@enduml
```

## 12. Biểu đồ tuần tự: thêm vào Google Calendar

```plantuml
@startuml
actor User as U
participant "OutfitPlanner.jsx" as FE
participant "Google Calendar" as GC

U -> FE: Bấm Google Calendar
FE -> GC: Mở calendarUrl trong tab mới
GC -> U: Hiển thị form tạo sự kiện đã điền sẵn
U -> GC: Chỉnh reminder hoặc nội dung nếu muốn
U -> GC: Lưu sự kiện
GC -> U: Google Calendar tự nhắc lịch
@enduml
```

## 13. Trạng thái rỗng và lỗi

### 13.1. Chưa có kế hoạch

Frontend hiển thị empty state để user biết cần tạo kế hoạch đầu tiên.

### 13.2. Thời gian không hợp lệ

Nếu `scheduledAt` rỗng hoặc sai định dạng, backend trả lỗi 400. Frontend hiển thị lỗi để user chỉnh lại.

### 13.3. Thời gian nằm trong quá khứ

Nếu user chọn thời điểm đã qua, backend trả:

```text
Hãy chọn thời gian trong tương lai.
```

### 13.4. Không tạo được outfit

Nếu tủ đồ quá ít hoặc không có item phù hợp, backend có thể trả lỗi:

```text
Chưa tạo được outfit cho kế hoạch này. Hãy thêm ít nhất một áo và một quần phù hợp hơn hoặc đổi dịp mặc.
```

### 13.5. Lỗi thời tiết hoặc recommendation

Nếu weather service hoặc recommendation lỗi trong lúc tạo kế hoạch, API trả lỗi server. Khi refresh tự động trong `getPlans`, lỗi từng kế hoạch được log và backend tiếp tục trả các kế hoạch còn lại để trang không bị sập toàn bộ.

## 14. Bảo mật và phân quyền

- Tất cả API kế hoạch yêu cầu đăng nhập.
- UserId lấy từ token.
- Khi refresh hoặc xoá, backend tìm theo cả `_id` và `userId`.
- User không thể refresh hoặc xoá kế hoạch của user khác.
- Google Calendar chỉ là link mở ngoài, không cần lưu OAuth token.

## 15. Vai trò trong hệ thống

Kế hoạch outfit liên kết với các module:

- Gợi ý outfit: tái sử dụng `generateRecommendationPayload`.
- Thời tiết: dùng forecast theo thời điểm tương lai.
- Phong thuỷ: truyền ngày mục tiêu và mục tiêu phong thuỷ vào recommendation.
- Tủ đồ: recommendation chọn item từ wardrobe.
- Google Calendar: xuất kế hoạch ra lịch mà không phụ thuộc API.

## 16. Checklist kiểm thử

### 16.1. Kiểm thử tạo kế hoạch

- Chọn thời gian trong tương lai.
- Chọn dịp nhanh.
- Nhập tên kế hoạch.
- Bấm Tạo kế hoạch.
- Kiểm tra kế hoạch mới xuất hiện.
- Kiểm tra countdown chạy mỗi giây.
- Kiểm tra weather chip có nhiệt độ và mô tả.
- Kiểm tra outfit có item phần trên/phần dưới nếu tủ đủ đồ.

### 16.2. Kiểm thử dịp tuỳ chỉnh

- Nhập dịp cụ thể như “3 ngày nữa đi họp lớp”.
- Tạo kế hoạch.
- Kiểm tra title và explanation phản ánh ngữ cảnh nhập.

### 16.3. Kiểm thử phong thuỷ

- Bật “Thêm phong thuỷ”.
- Chọn mục tiêu phong thuỷ.
- Tạo kế hoạch.
- Kiểm tra card lý do có điểm hoặc nội dung phong thuỷ nếu backend recommendation trả về.

### 16.4. Kiểm thử cập nhật

- Bấm nút Cập nhật trên kế hoạch.
- Kiểm tra thời tiết và outfit được refresh.
- Kiểm tra thông báo thành công.

### 16.5. Kiểm thử Google Calendar

- Bấm Google Calendar.
- Kiểm tra trình duyệt mở đúng trang tạo sự kiện.
- Kiểm tra tên sự kiện, thời gian, location và mô tả đã có sẵn.

### 16.6. Kiểm thử xoá

- Bấm xoá kế hoạch.
- Xác nhận.
- Kiểm tra kế hoạch biến mất khỏi danh sách.

## 17. Hướng nâng cấp

Các nâng cấp hợp lý sau MVP:

- Cho phép sửa kế hoạch đã tạo.
- Đánh dấu kế hoạch đã hoàn thành.
- Tự chuyển kế hoạch đã qua sang trạng thái `completed`.
- Cho phép chọn nhiều location hơn.
- Tạo nhiều phương án outfit cho cùng một kế hoạch.
- Cho phép user khoá một món bắt buộc phải dùng trong kế hoạch.
- Xuất file `.ics` bên cạnh link Google Calendar.
- Gửi email nhắc lịch nếu sau này muốn dùng Brevo/Resend.
