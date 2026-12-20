# 11. Insight cá nhân

## 1. Mục tiêu chức năng

Insight cá nhân là trang phân tích thói quen và chất lượng sử dụng tủ đồ của từng người dùng. Khác với trang Báo cáo tủ đồ tổng thể, trang Insight tập trung vào câu hỏi: “Từ dữ liệu tủ đồ, lịch mặc và danh sách cần mua hiện tại, người dùng nên hiểu gì về thói quen mặc đồ của mình và nên làm gì trong tuần này?”.

Chức năng này giúp hệ thống không chỉ dừng lại ở việc lưu quần áo và gợi ý outfit tức thời, mà còn chuyển dữ liệu tích lũy thành nhận xét có ý nghĩa:

- Người dùng đang dùng màu nào nhiều nhất.
- Người dùng nghiêng về phong cách nào.
- Tủ đồ có thiếu nhóm món quan trọng như giày hay không.
- Có bao nhiêu món chưa từng được ghi nhận đã mặc.
- Trong tuần này nên thử outfit sáng màu hơn, mua bổ sung món nào hoặc mặc lại món nào ít dùng.

Trong project hiện tại, Insight cá nhân được tính bằng rule và thống kê ở backend. Chức năng này không gọi Groq, Gemini, LightX, Hugging Face hoặc provider AI tạo sinh. Điều này giúp trang Insight chạy nhanh, ổn định, dễ kiểm thử và dễ giải thích khi trình bày đồ án.

## 2. Phạm vi hiện tại

Insight cá nhân hiện hỗ trợ:

- Lấy toàn bộ item tủ đồ của user đang đăng nhập.
- Lấy tối đa 180 bản ghi lịch mặc gần nhất.
- Lấy tối đa 20 món đang mở trong danh sách cần mua.
- Tính số món trong tủ đồ.
- Tính số lần đã ghi lịch mặc.
- Tính số món chưa từng mặc.
- Tính số món đang cần mua.
- Xác định màu phổ biến nhất.
- Xác định phong cách phổ biến nhất.
- Xác định mùa phổ biến nhất.
- Phát hiện thiếu giày.
- Sinh danh sách insight nổi bật.
- Sinh gợi ý hành động cho tuần này.
- Sinh dữ liệu biểu đồ theo màu, phong cách, mùa và loại đồ.
- Hiển thị các món trong Wishlist cần cân nhắc.

Insight cá nhân hiện chưa có:

- Lưu lịch sử insight theo ngày hoặc theo tuần.
- So sánh tiến bộ giữa nhiều tuần.
- Gửi email báo cáo cá nhân.
- Dùng AI viết đoạn nhận xét dài.
- Dự đoán xu hướng mặc đồ bằng mô hình học máy.

## 3. Các file liên quan

### Backend

- `backend/src/controllers/insight.controller.js`
  - Chứa toàn bộ logic tạo Insight cá nhân.
  - Tổng hợp dữ liệu từ tủ đồ, lịch mặc và wishlist.
  - Tính insight, biểu đồ và gợi ý tuần.

- `backend/src/routes/insight.routes.js`
  - Khai báo route API cho Insight cá nhân.

- `backend/server.js`
  - Mount route `/api/insights`.
  - Bọc route bằng middleware xác thực `requireAuth`.

- `backend/src/models/WardrobeItem.js`
  - Nguồn dữ liệu chính về item trong tủ đồ.
  - Cung cấp category, style, color family, season, last worn date và metadata liên quan.

- `backend/src/models/WearLog.js`
  - Nguồn dữ liệu lịch sử mặc đồ.
  - Được dùng để biết người dùng đã mặc item nào trong thực tế.

- `backend/src/models/WishlistItem.js`
  - Nguồn dữ liệu danh sách cần mua.
  - Được dùng để hiển thị các món còn đang mở trong kế hoạch mua sắm.

### Frontend

- `frontend/src/pages/Insight.jsx`
  - Trang giao diện chính của chức năng Insight cá nhân.
  - Gọi API `/api/insights`.
  - Hiển thị thống kê, insight, gợi ý tuần, biểu đồ và wishlist.

- `frontend/src/App.jsx`
  - Chứa điều hướng sidebar đến trang Insight.

- `frontend/src/App.jsx`
  - Khai báo route frontend đến trang Insight.

## 4. API

### 4.1. Lấy Insight cá nhân

```http
GET /api/insights
Authorization: Bearer <access_token>
```

Route này yêu cầu đăng nhập. Backend lấy `userId` từ `req.user._id`, không nhận `userId` từ client. Vì vậy user chỉ xem được insight của chính mình.

Response thành công có dạng:

```json
{
  "summary": {
    "totalItems": 17,
    "wearLogs": 3,
    "unusedItems": 12,
    "unusedRatio": 71,
    "openWishlist": 2,
    "missingShoes": true,
    "topColor": {
      "code": "Trung tinh",
      "label": "trung tính",
      "count": 8
    },
    "topStyle": {
      "code": "Minimalist",
      "label": "tối giản",
      "count": 5
    }
  },
  "insights": [],
  "weeklySuggestions": [],
  "charts": {
    "colors": [],
    "styles": [],
    "seasons": [],
    "categories": []
  },
  "wishlist": []
}
```

Nếu xảy ra lỗi server, API trả:

```json
{
  "message": "Lỗi server khi tạo báo cáo insight cá nhân"
}
```

## 5. Luồng xử lý backend

File chính: `backend/src/controllers/insight.controller.js`

Hàm chính: `getPersonalInsights(req, res)`

Luồng xử lý:

1. Lấy `userId` từ token đăng nhập.
2. Truy vấn song song 3 nguồn dữ liệu:
   - Tất cả `WardrobeItem` của user.
   - 180 `WearLog` gần nhất của user, có populate `itemIds`.
   - 20 `WishlistItem` có trạng thái `open`.
3. Tạo tập `wornIds` từ các item đã xuất hiện trong lịch mặc.
4. Tạo danh sách `wornItems` từ item đã populate trong wear logs.
5. Chọn nguồn thống kê:
   - Nếu đã có lịch mặc, ưu tiên phân tích từ `wornItems`.
   - Nếu chưa có lịch mặc, dùng toàn bộ `items` trong tủ.
6. Tính số món chưa từng mặc:
   - Item không có `last_worn_date`.
   - Và item không nằm trong `wornIds`.
7. Thống kê các nhóm:
   - `color_family`
   - `style`
   - `season`
   - `category`
8. Xác định màu, phong cách và mùa phổ biến nhất.
9. Kiểm tra thiếu giày bằng category `Shoes` hoặc `Giay`.
10. Tính tỷ lệ màu trung tính và tỷ lệ chưa mặc.
11. Sinh `insights`.
12. Sinh `weeklySuggestions`.
13. Sinh dữ liệu biểu đồ rút gọn bằng `compactCounts`.
14. Trả dữ liệu cho frontend.

## 6. Quy tắc tính toán quan trọng

### 6.1. Nguồn dữ liệu ưu tiên

Nếu người dùng đã có lịch mặc, Insight ưu tiên phân tích trên những món thực sự đã mặc:

```js
const sourceItems = wornItems.length ? wornItems : items;
```

Ý nghĩa:

- Khi user mới dùng app và chưa ghi lịch mặc, hệ thống vẫn có insight từ tủ đồ.
- Khi user dùng lâu hơn, insight phản ánh hành vi thật chứ không chỉ dựa vào đồ đang sở hữu.

### 6.2. Món chưa từng mặc

Một item được xem là chưa từng mặc khi:

- Không có `last_worn_date`.
- Không xuất hiện trong bất kỳ `WearLog` nào.

Điều này giúp dọn tủ và gợi ý outfit chính xác hơn vì hệ thống phân biệt được “món đang có” và “món thực sự được dùng”.

### 6.3. Thiếu giày

Backend kiểm tra thiếu giày bằng category:

- `Shoes`
- `Giay`

Nếu không có nhóm này, Insight sinh nhận xét và gợi ý mua giày trung tính.

### 6.4. Nhãn tiếng Việt

Controller có bảng `valueLabels` để chuyển dữ liệu nội bộ thành nhãn tiếng Việt có dấu:

| Mã dữ liệu | Nhãn hiển thị |
| --- | --- |
| `Trung tinh` | trung tính |
| `Sang mau` | sáng màu |
| `Toi mau` | tối màu |
| `Noi bat` | nổi bật |
| `Minimalist` | tối giản |
| `Casual` | thường ngày |
| `Formal` | trang trọng |
| `Streetwear` | đường phố |
| `Sporty` | thể thao |
| `Vintage` | cổ điển |
| `Ha` | hè |
| `Thu` | mưa/thu |
| `Dong` | lạnh |
| `Bon mua` | bốn mùa |

## 7. Cấu trúc dữ liệu trả về

### 7.1. `summary`

`summary` là nhóm số liệu tổng quan:

| Trường | Ý nghĩa |
| --- | --- |
| `totalItems` | Tổng số item trong tủ đồ |
| `wearLogs` | Số bản ghi lịch mặc gần nhất được lấy |
| `unusedItems` | Số item chưa từng mặc |
| `unusedRatio` | Tỷ lệ item chưa từng mặc |
| `openWishlist` | Số món đang mở trong wishlist |
| `missingShoes` | Tủ đồ có thiếu giày hay không |
| `topColor` | Màu phổ biến nhất |
| `topStyle` | Phong cách phổ biến nhất |

### 7.2. `insights`

`insights` là các nhận xét nổi bật. Mỗi insight có thể chứa:

| Trường | Ý nghĩa |
| --- | --- |
| `title` | Tiêu đề insight |
| `value` | Giá trị chính cần nhấn mạnh |
| `description` | Mô tả ngắn |
| `tone` | Màu trạng thái giao diện, ví dụ emerald, sky, amber, rose |
| `icon` | Tên biểu tượng gợi ý ở frontend |

### 7.3. `weeklySuggestions`

`weeklySuggestions` là danh sách hành động nên làm trong tuần. Ví dụ:

- Thử outfit sáng màu hơn nếu tủ đồ quá nhiều màu trung tính.
- Thêm giày trung tính nếu tủ thiếu giày.
- Chọn 1 đến 2 món lâu chưa mặc để thử lại.
- Lưu outfit đẹp vào Lookbook nếu tủ đồ đang cân bằng.

### 7.4. `charts`

`charts` chứa dữ liệu biểu đồ rút gọn:

```json
{
  "colors": [
    { "name": "Trung tinh", "label": "trung tính", "count": 8 }
  ],
  "styles": [],
  "seasons": [],
  "categories": []
}
```

Mỗi nhóm chỉ lấy tối đa 5 giá trị phổ biến nhất để giao diện không bị rối.

### 7.5. `wishlist`

Danh sách món đang cần mua được trả về ngắn gọn:

```json
{
  "_id": "wishlist_id",
  "title": "Giày sneaker trắng",
  "priority": "high",
  "reason": "Tủ đồ thiếu giày trung tính để phối nhiều dịp."
}
```

## 8. Thiết kế frontend

File chính: `frontend/src/pages/Insight.jsx`

Trang Insight được thiết kế thành các vùng:

1. Header
   - Tên trang: “Phân tích cá nhân”.
   - Mô tả: “Tóm tắt thói quen mặc đồ, khoảng trống tủ đồ và gợi ý nên thử trong tuần này.”
   - Nút làm mới.

2. Thống kê nhanh
   - Tổng món.
   - Đã ghi lịch mặc.
   - Chưa từng mặc.
   - Cần mua.

3. Điều đáng chú ý
   - Hiển thị các insight quan trọng nhất.
   - Có trạng thái loading và empty state.

4. Gợi ý tuần này
   - Card nền tối để nhấn mạnh hành động tiếp theo.
   - Nếu thiếu giày, có nút chuyển đến trang Cần mua.

5. Biểu đồ
   - Màu trong tủ.
   - Phong cách trong tủ.
   - Theo mùa.
   - Cấu trúc loại đồ.

6. Món nên cân nhắc mua
   - Hiển thị từ wishlist đang mở.

Frontend chỉ hiển thị dữ liệu backend trả về. Các phép tính chính không nằm ở frontend.

## 9. Biểu đồ tuần tự

```plantuml
@startuml
actor User as U
participant "Insight.jsx" as FE
participant "GET /api/insights" as API
participant "requireAuth" as Auth
participant "insight.controller.js" as C
database "MongoDB" as DB

U -> FE: Mở trang Insight
FE -> API: GET /api/insights\nAuthorization: Bearer token
API -> Auth: Kiểm tra token
Auth --> API: req.user
API -> C: getPersonalInsights(req, res)
C -> DB: Lấy WardrobeItem theo userId
C -> DB: Lấy WearLog gần nhất và populate itemIds
C -> DB: Lấy WishlistItem status=open
DB --> C: items, wearLogs, wishlist
C -> C: Tính top color, top style, unused ratio
C -> C: Sinh insights, weeklySuggestions, charts
C --> API: JSON response
API --> FE: summary, insights, charts, wishlist
FE -> U: Hiển thị báo cáo insight cá nhân
@enduml
```

## 10. Trạng thái rỗng và lỗi

### 10.1. Chưa có dữ liệu tủ đồ

Nếu user chưa có item, backend vẫn trả response hợp lệ:

- `totalItems = 0`
- `unusedItems = 0`
- `charts` rỗng
- Insight có thể chỉ còn các gợi ý cơ bản

Frontend cần hiển thị trạng thái nhẹ nhàng thay vì coi đây là lỗi.

### 10.2. Chưa có lịch mặc

Nếu chưa có `WearLog`, backend dùng toàn bộ tủ đồ để phân tích. Điều này giúp trang Insight vẫn hữu ích với user mới.

### 10.3. Lỗi server

Nếu truy vấn database lỗi, API trả 500. Frontend hiển thị thông báo:

```text
Không thể tải insight cá nhân.
```

## 11. Bảo mật và phân quyền

- API yêu cầu đăng nhập.
- UserId lấy từ token, không lấy từ query hoặc body.
- User không thể xem insight của user khác.
- Không có route admin trong module này.
- Dữ liệu wishlist trả về chỉ gồm thông tin cần hiển thị, không trả toàn bộ document.

## 12. Vai trò trong hệ thống

Insight cá nhân liên kết trực tiếp với các module:

- Tủ đồ: cung cấp item và metadata.
- Lịch mặc: cung cấp hành vi mặc thực tế.
- Wishlist: cung cấp kế hoạch mua sắm còn mở.
- Dọn tủ: có thể tận dụng thông tin món chưa mặc.
- Gợi ý outfit: có thể được nâng cấp để ưu tiên món ít mặc hoặc màu người dùng ít dùng.

## 13. Checklist kiểm thử

### 13.1. Kiểm thử API

- Đăng nhập user hợp lệ.
- Gọi `GET /api/insights`.
- Kiểm tra response có `summary`, `insights`, `weeklySuggestions`, `charts`, `wishlist`.
- Tạo thêm item có nhiều màu khác nhau, kiểm tra `topColor`.
- Tạo WearLog, kiểm tra `wearLogs` tăng.
- Tạo WishlistItem status `open`, kiểm tra `openWishlist` tăng.
- Xóa toàn bộ giày, kiểm tra `missingShoes = true`.

### 13.2. Kiểm thử giao diện

- Mở trang Insight khi có dữ liệu.
- Kiểm tra các số tổng quan hiển thị đúng.
- Bấm Làm mới.
- Kiểm tra biểu đồ không tràn chữ.
- Kiểm tra trạng thái chưa có insight.
- Kiểm tra nút chuyển sang Cần mua nếu có gợi ý mua giày.

### 13.3. Kiểm thử bảo mật

- Gọi API khi không có token, phải bị chặn.
- Dùng token user A, không được thấy dữ liệu user B.

## 14. Hướng nâng cấp

Các nâng cấp hợp lý sau MVP:

- Lưu snapshot insight theo tuần để so sánh tiến bộ.
- Thêm biểu đồ xu hướng mặc đồ theo tháng.
- Gửi email tổng kết tuần.
- Dùng Groq hoặc Gemini để viết phần diễn giải tự nhiên hơn, nhưng vẫn nên giữ số liệu rule-based làm nguồn chính.
- Kết hợp với Rule Engine để gợi ý thử phong cách mới có kiểm soát.
- Cho người dùng đặt mục tiêu cá nhân, ví dụ “mặc sáng màu hơn”, “giảm mua đồ trùng”, “mặc lại đồ cũ nhiều hơn”.
