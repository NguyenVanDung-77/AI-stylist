# Nhóm chức năng 3: Quản lý tủ đồ

## 1. Mục tiêu chức năng

Chức năng quản lý tủ đồ là phần lõi của hệ thống AI Stylist. Đây là nơi người dùng xem lại toàn bộ quần áo đã upload, lọc theo metadata, chỉnh sửa thông tin từng món, đánh dấu yêu thích và xóa món không còn dùng.

Về mặt sản phẩm, tủ đồ không chỉ là danh sách ảnh. Nó là nguồn dữ liệu chính để các chức năng khác hoạt động:

- Stylist AI dùng metadata trong tủ đồ để gợi ý outfit.
- Dọn tủ dùng metadata để phát hiện món trùng, món lệch hồ sơ và món thiếu.
- Packing List dùng tủ đồ để gom outfit theo số ngày đi.
- Lịch mặc dùng tủ đồ để thống kê món mặc nhiều hoặc lâu chưa mặc.
- Báo cáo tủ đồ dùng tủ đồ để chấm điểm tổng thể.

Vì vậy, chức năng này được thiết kế theo hướng nhẹ, rõ ràng và phù hợp kiến trúc monolith Node.js + Express. Backend xử lý lọc, phân trang, cập nhật và thống kê. Frontend tập trung vào trải nghiệm xem, lọc, chỉnh sửa nhanh và xem chi tiết.

## 2. Phạm vi hiện tại

### 2.1. Đã có trong project

Project hiện tại đã có các phần chính sau:

- Xem danh sách món đồ trong tủ.
- Tìm kiếm theo tên file gốc, loại đồ, phong cách, dịp mặc, nhóm màu và mùa.
- Lọc theo loại đồ, phong cách, dịp mặc, nhóm màu, mùa và trạng thái yêu thích.
- Phân trang danh sách tủ đồ.
- Xem thống kê nhanh của tủ đồ.
- Đánh dấu hoặc bỏ đánh dấu yêu thích.
- Sửa metadata của một món đồ.
- Xóa món đồ khỏi database và xóa file ảnh local trong thư mục upload.
- Lấy dữ liệu phân tích tủ đồ.
- Lấy báo cáo tổng thể tủ đồ.

### 2.2. Chưa phải trọng tâm ở phiên bản hiện tại

Các phần sau chưa được xem là lõi của MVP hiện tại:

- Sửa nhiều món cùng lúc.
- Xóa nhiều món cùng lúc trong trang tủ đồ.
- Kéo thả để sắp xếp thủ công.
- Chia sẻ tủ đồ cho người khác.
- Đồng bộ lưu trữ ảnh qua Cloudinary/S3 bắt buộc.
- Tag tự do không nằm trong taxonomy.

Những phần này có thể mở rộng sau, nhưng hiện tại hệ thống ưu tiên tủ đồ nhẹ, dễ hiểu và đủ dữ liệu để AI gợi ý tốt.

## 3. Thiết kế tổng thể

Luồng chính của chức năng tủ đồ:

1. Người dùng đăng nhập.
2. Frontend gọi API lấy danh sách tủ đồ theo `userId`.
3. Backend tạo query lọc dựa trên query string.
4. Backend lấy toàn bộ item của user để tính thống kê.
5. Backend lấy danh sách item đã lọc theo phân trang.
6. Frontend hiển thị hero thống kê, bộ lọc, grid item và điều khiển phân trang.
7. Khi người dùng sửa, yêu thích hoặc xóa item, frontend gọi API tương ứng.
8. Backend kiểm tra đúng item thuộc user rồi cập nhật hoặc xóa.
9. Frontend tải lại danh sách để đồng bộ UI.

Thiết kế này giữ cho backend là nguồn dữ liệu đúng, tránh để frontend tự lọc toàn bộ dữ liệu khi số lượng item tăng lên.

## 4. Các file liên quan

| File | Vai trò |
| --- | --- |
| `backend/src/routes/wardrobe.routes.js` | Khai báo các route của chức năng tủ đồ. |
| `backend/src/controllers/wardrobe.controller.js` | Xử lý list, filter, phân trang, thống kê, sửa, yêu thích và xóa item. |
| `backend/src/models/WardrobeItem.js` | Model MongoDB lưu metadata từng món đồ. |
| `backend/src/models/StyleProfile.js` | Dùng trong báo cáo tủ đồ để so với phong cách cá nhân. |
| `frontend/src/pages/Wardrobe.jsx` | Trang giao diện quản lý tủ đồ. |
| `frontend/src/i18n/options.js` | Danh sách option metadata dùng trên UI. |
| `frontend/src/utils/metadataLabels.js` | Chuẩn hóa nhãn tiếng Việt từ mã metadata. |
| `backend/uploads/` | Nơi lưu file ảnh upload local. |

## 5. Mô hình dữ liệu

Model chính của chức năng này là `WardrobeItem`.

### 5.1. Bảng dữ liệu WardrobeItem

| Trường | Kiểu dữ liệu | Ý nghĩa |
| --- | --- | --- |
| `userId` | `String` | Chủ sở hữu món đồ. Đây là khóa dùng để tách dữ liệu từng user. |
| `originalName` | `String` | Tên file gốc khi upload. Dùng để tìm kiếm và hiển thị. |
| `image_url` | `String` | Đường dẫn ảnh đã lưu. |
| `category` | `String` | Loại đồ, ví dụ `Tops`, `Bottoms`, `Outerwear`, `Shoes`. |
| `hex_colors` | `String[]` | Danh sách màu dạng mã hex. |
| `detected_tags` | `String[]` | Tag nhận diện hoặc tag phụ trợ. |
| `pattern` | `String` | Họa tiết, ví dụ trơn, kẻ sọc, caro. |
| `season` | `String` | Mùa phù hợp, ví dụ hè, mưa, lạnh, bốn mùa. |
| `occasion` | `String` | Dịp mặc phù hợp. |
| `material` | `String` | Chất liệu, ví dụ cotton, denim, linen. |
| `style` | `String` | Phong cách, ví dụ casual, formal, streetwear. |
| `fit` | `String` | Form dáng, ví dụ regular, slim-fit, oversized, relaxed. |
| `length` | `String` | Độ dài, ví dụ ngắn, vừa, dài. |
| `warmth_level` | `Number` | Độ ấm của món đồ, dùng cho rule thời tiết. |
| `color_family` | `String` | Nhóm màu, ví dụ trung tính, sáng màu, tối màu, nổi bật. |
| `isFavorite` | `Boolean` | Đánh dấu món yêu thích. |
| `metadata_source` | `String` | Nguồn metadata, hiện có `manual` và `imported`. |
| `last_worn_date` | `Date` | Ngày mặc gần nhất, dùng cho lịch mặc và gợi ý độ mới. |
| `createdAt` | `Date` | Ngày tạo item. |

### 5.2. Lý do thiết kế

Metadata được lưu trực tiếp trong `WardrobeItem` thay vì tách quá nhiều bảng con. Cách này phù hợp với định hướng monolith nhẹ:

- Query đơn giản.
- Không cần join phức tạp.
- Dễ lọc và phân trang.
- Dễ đưa dữ liệu vào rule engine.
- Phù hợp với MongoDB vì mỗi item có metadata tương đối độc lập.

Các taxonomy như category, style, occasion, color family vẫn có phần quản lý riêng ở admin, nhưng item vẫn lưu giá trị metadata trực tiếp để tối ưu đọc dữ liệu.

## 6. API backend

Tất cả API của nhóm này nằm dưới route:

```text
/api/wardrobe
```

### 6.1. Lấy danh sách tủ đồ

```http
GET /api/wardrobe
```

Query hỗ trợ:

| Query | Ý nghĩa |
| --- | --- |
| `page` | Trang hiện tại. Mặc định là `1`. |
| `limit` | Số item mỗi trang. Mặc định là `12`, tối đa `48`. |
| `search` | Tìm theo tên, category, style, occasion, màu hoặc mùa. |
| `category` | Lọc theo loại đồ. |
| `style` | Lọc theo phong cách. |
| `occasion` | Lọc theo dịp mặc. |
| `color_family` | Lọc theo nhóm màu. |
| `season` | Lọc theo mùa. |
| `favorite` | Nếu là `true` thì chỉ lấy món yêu thích. |

Response chính:

```json
{
  "items": [],
  "stats": {},
  "filteredTotal": 0,
  "pagination": {
    "page": 1,
    "limit": 12,
    "totalPages": 1,
    "hasPrev": false,
    "hasNext": false
  }
}
```

Điểm quan trọng: `stats` được tính từ toàn bộ tủ đồ của user, còn `items` là danh sách sau khi lọc và phân trang.

### 6.2. Lấy phân tích tủ đồ

```http
GET /api/wardrobe/analytics
```

API này trả về các chỉ số nhanh như tổng món, điểm sẵn sàng, điểm theo mùa, top category/style/color và gợi ý bổ sung.

### 6.3. Lấy báo cáo tủ đồ

```http
GET /api/wardrobe/report
```

API này trả về báo cáo chi tiết hơn, gồm:

- Điểm đa dạng màu.
- Điểm cân bằng category.
- Điểm khớp phong cách cá nhân.
- Điểm sẵn sàng theo thời tiết.
- Điểm trùng lặp.
- Tổng điểm tủ đồ.
- Nhóm đồ nên xem lại.
- Gợi ý cải thiện.

### 6.4. Đánh dấu yêu thích

```http
PUT /api/wardrobe/:id/favorite
```

Nếu body có `isFavorite`, backend sẽ set theo giá trị đó. Nếu không có, backend sẽ đảo trạng thái hiện tại.

### 6.5. Cập nhật metadata

```http
PUT /api/wardrobe/:id
```

Các trường được phép sửa:

- `category`
- `pattern`
- `season`
- `occasion`
- `material`
- `style`
- `fit`
- `length`
- `warmth_level`
- `color_family`
- `hex_color`

Trường `hex_color` được chuyển thành phần tử đầu tiên trong mảng `hex_colors`.

Backend không cho sửa tùy tiện mọi trường để tránh client thay đổi `userId`, `image_url` hoặc các trường hệ thống.

### 6.6. Xóa item

```http
DELETE /api/wardrobe/:id
```

Backend chỉ xóa item nếu `_id` và `userId` khớp. Sau khi xóa document trong MongoDB, backend cũng cố gắng xóa file ảnh local trong `backend/uploads`.

Phần xóa file có kiểm tra đường dẫn tuyệt đối để tránh xóa nhầm ra ngoài thư mục upload.

## 7. Luồng frontend

Trang chính là `frontend/src/pages/Wardrobe.jsx`.

Các state quan trọng:

- `items`: danh sách item đang hiển thị.
- `stats`: thống kê tủ đồ.
- `filters`: bộ lọc hiện tại.
- `pagination`: trạng thái phân trang.
- `editingItem`: item đang mở modal sửa.
- `saving`: trạng thái đang lưu.
- `message`: thông báo thao tác.

Khi trang load hoặc khi filter thay đổi, frontend gọi `fetchWardrobe()` để lấy dữ liệu mới.

Khi người dùng thay đổi filter:

1. State `filters` thay đổi.
2. `page` được đưa về `1`.
3. Frontend gọi lại API.
4. Backend trả về danh sách đã lọc.
5. UI cập nhật grid item.

Khi người dùng chuyển trang:

1. Frontend cập nhật `pagination.page`.
2. API được gọi lại với page mới.
3. Grid item hiển thị trang tương ứng.

## 8. Luồng sửa metadata

Người dùng có thể mở chi tiết item và sửa metadata.

Luồng xử lý:

1. Người dùng chọn item.
2. Frontend mở modal/chế độ sửa.
3. Người dùng chỉnh các field như category, style, occasion, mùa, form, độ ấm.
4. Frontend gửi `PUT /api/wardrobe/:id`.
5. Backend chỉ lấy các field nằm trong whitelist.
6. Backend cập nhật MongoDB.
7. Frontend đóng modal và tải lại danh sách.

Thiết kế whitelist giúp tránh lỗi bảo mật khi client gửi thừa field.

## 9. Luồng yêu thích và xóa

### 9.1. Đánh dấu yêu thích

Đánh dấu yêu thích giúp người dùng ưu tiên món quan trọng. Trạng thái này cũng có thể được các module khác dùng để ưu tiên hoặc thống kê.

Luồng:

1. Người dùng bấm nút yêu thích trên item.
2. Frontend gọi `PUT /api/wardrobe/:id/favorite`.
3. Backend kiểm tra item thuộc user.
4. Backend cập nhật `isFavorite`.
5. Frontend cập nhật lại item.

### 9.2. Xóa item

Luồng:

1. Người dùng chọn xóa item.
2. Frontend gọi `DELETE /api/wardrobe/:id`.
3. Backend kiểm tra item thuộc user.
4. Backend xóa document.
5. Backend cố gắng xóa file local nếu file nằm trong thư mục upload.
6. Frontend reload danh sách.

## 10. Thống kê và báo cáo liên quan

Chức năng tủ đồ không chỉ trả về danh sách item mà còn tạo dữ liệu cho dashboard và báo cáo.

### 10.1. Thống kê nhanh

`buildStats(items)` tạo:

- Tổng số món.
- Số món yêu thích.
- Số lượng theo category.
- Số lượng theo style.
- Số lượng theo occasion.
- Số lượng theo color family.
- Số lượng theo season.

### 10.2. Analytics

`buildAnalytics(items)` tạo:

- Điểm sẵn sàng.
- Điểm theo mùa.
- Top category/style/color.
- Gợi ý bổ sung cơ bản.

### 10.3. Báo cáo tổng thể

`buildWardrobeReport(userId)` tạo báo cáo sâu hơn:

- Độ đa dạng màu.
- Độ cân bằng áo/quần/giày.
- Độ khớp phong cách cá nhân.
- Độ sẵn sàng theo thời tiết.
- Độ trùng lặp.
- Gợi ý cải thiện.
- Nhóm món nên xem lại.

Báo cáo này dùng cả `WardrobeItem` và `StyleProfile`.

## 11. Biểu đồ tuần tự: xem, lọc và phân trang tủ đồ

```plantuml
@startuml
actor User as U
participant "Wardrobe.jsx" as FE
participant "wardrobe.routes.js" as Route
participant "wardrobe.controller.js" as Controller
database "MongoDB\nWardrobeItem" as DB

U -> FE: Mở trang Tủ đồ
FE -> Route: GET /api/wardrobe?page=1&limit=12&filters...
Route -> Controller: listWardrobe(req, res)
Controller -> Controller: buildQuery(req)
Controller -> DB: find({ userId })
DB --> Controller: allItems
Controller -> Controller: buildStats(allItems)
Controller -> DB: find(query).sort().skip().limit()
DB --> Controller: pagedItems
Controller -> DB: countDocuments(query)
DB --> Controller: filteredTotal
Controller --> Route: items, stats, pagination
Route --> FE: JSON response
FE --> U: Hiển thị hero, bộ lọc, grid item, phân trang
@enduml
```

## 12. Biểu đồ tuần tự: sửa metadata item

```plantuml
@startuml
actor User as U
participant "Wardrobe.jsx" as FE
participant "wardrobe.routes.js" as Route
participant "wardrobe.controller.js" as Controller
database "MongoDB\nWardrobeItem" as DB

U -> FE: Mở item và chỉnh metadata
FE -> Route: PUT /api/wardrobe/:id
Route -> Controller: updateWardrobeItem(req, res)
Controller -> Controller: Lọc field được phép sửa
Controller -> DB: findOneAndUpdate({ _id, userId }, update)
DB --> Controller: item đã cập nhật
Controller --> Route: message, item
Route --> FE: JSON response
FE -> FE: Tải lại danh sách
FE --> U: Hiển thị metadata mới
@enduml
```

## 13. Biểu đồ tuần tự: xóa item

```plantuml
@startuml
actor User as U
participant "Wardrobe.jsx" as FE
participant "wardrobe.controller.js" as Controller
database "MongoDB\nWardrobeItem" as DB
participant "backend/uploads" as Uploads

U -> FE: Bấm xóa món đồ
FE -> Controller: DELETE /api/wardrobe/:id
Controller -> DB: findOneAndDelete({ _id, userId })
DB --> Controller: deletedItem
alt item có file local trong uploads
  Controller -> Uploads: Xóa file ảnh
end
Controller --> FE: message
FE -> FE: Reload danh sách
FE --> U: Món đồ biến mất khỏi tủ
@enduml
```

## 14. Ràng buộc bảo mật và tính đúng đắn

Các điểm quan trọng:

- Mọi thao tác đều lọc theo `userId`, tránh user này sửa hoặc xóa đồ của user khác.
- Cập nhật metadata dùng whitelist field.
- Xóa file local kiểm tra đường dẫn để không xóa ra ngoài thư mục upload.
- Phân trang giới hạn `limit` tối đa `48`, tránh request quá nặng.
- Search dùng regex trên các trường metadata chính, phù hợp demo và số lượng dữ liệu vừa phải.

## 15. Checklist test chức năng

Khi test nhóm chức năng này, nên kiểm tra:

- Upload vài món đồ rồi vào trang Tủ đồ xem có hiển thị không.
- Lọc theo `Áo`, `Quần`, `Áo khoác`.
- Lọc theo phong cách, dịp mặc, nhóm màu và mùa.
- Tìm kiếm bằng tên file hoặc metadata.
- Bấm yêu thích, reload trang và kiểm tra trạng thái còn đúng không.
- Sửa metadata một món, reload trang và kiểm tra dữ liệu đã đổi.
- Xóa một món và kiểm tra item biến mất khỏi UI.
- Thêm nhiều hơn 12 món để kiểm tra phân trang.
- Kiểm tra dashboard/báo cáo có cập nhật số liệu theo tủ đồ mới không.

## 16. Hướng mở rộng

Các hướng mở rộng hợp lý:

- Bulk edit metadata cho nhiều item.
- Bulk delete có xác nhận.
- Tự động gợi ý chỉnh metadata khi item bị thiếu trường.
- Lọc nâng cao theo độ ấm, chất liệu và form.
- Gắn tag tự do cho user nâng cao.
- Lưu ảnh lên cloud storage nếu deploy production.
- Tối ưu index MongoDB cho `userId`, `category`, `style`, `occasion`, `color_family`, `season`, `createdAt`.

