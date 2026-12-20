# Chức năng 08 - Tủ đồ theo mùa

## 1. Mục tiêu chức năng

Tủ đồ theo mùa là lớp metadata giúp hệ thống hiểu một món đồ phù hợp với kiểu thời tiết nào. Đây không phải một trang độc lập riêng biệt, mà là một năng lực xuyên suốt nhiều chức năng: upload, quản lý tủ đồ, gợi ý outfit, packing list, báo cáo tủ đồ, insight và wishlist.

Nếu chỉ biết một món là áo hoặc quần, hệ thống chưa đủ thông minh để gợi ý trong bối cảnh thật. Ví dụ áo khoác dày không nên được ưu tiên khi trời 36°C, quần short phù hợp đi biển hơn đi công sở, áo thoáng nhẹ nên được ưu tiên cho mùa hè. Vì vậy, trường `season` được dùng để tăng chất lượng gợi ý nhưng vẫn giữ kiến trúc nhẹ.

Mục tiêu chính:

- Gắn mùa phù hợp cho từng món đồ.
- Cho phép người dùng sửa mùa khi AI phân tích sai.
- Dùng mùa kết hợp thời tiết để gợi ý outfit hợp lý hơn.
- Dùng mùa kết hợp dự báo thời tiết để tạo Packing List.
- Dùng mùa để phát hiện tủ đồ thiếu đồ hè, thiếu đồ lạnh hoặc thiếu đồ bốn mùa.

## 2. Phạm vi hiện tại

Chức năng tủ đồ theo mùa hiện được triển khai dưới dạng metadata trong các item.

Các giá trị mùa nội bộ:

| Mã dữ liệu | Nhãn tiếng Việt | Ý nghĩa |
|---|---|---|
| `Bon mua` | Bốn mùa | Món có thể mặc linh hoạt quanh năm. |
| `Xuan` | Xuân | Món phù hợp thời tiết nhẹ, dễ chịu. |
| `Ha` | Hạ | Món phù hợp thời tiết nóng, cần thoáng mát. |
| `Thu` | Thu | Món phù hợp thời tiết mát, mưa nhẹ hoặc cần layer mỏng. |
| `Dong` | Đông | Món phù hợp thời tiết lạnh hoặc cần giữ ấm. |

Lưu ý quan trọng: database lưu mã dữ liệu không dấu để ổn định xử lý. Giao diện chuyển mã này thành tiếng Việt có dấu thông qua i18n.

## 3. File liên quan

### Backend

| File | Vai trò |
|---|---|
| `backend/src/models/WardrobeItem.js` | Lưu trường `season` cho từng món đồ. |
| `backend/src/controllers/upload.controller.js` | AI phân tích ảnh và trả về mùa gợi ý, user có thể chỉnh trước khi lưu. |
| `backend/src/controllers/wardrobe.controller.js` | Lọc, tìm kiếm, chỉnh sửa item theo mùa; tính báo cáo theo mùa. |
| `backend/src/controllers/recommendation.controller.js` | Dùng mùa, thời tiết, độ ấm và ngữ cảnh để chấm điểm outfit. |
| `backend/src/controllers/packing.controller.js` | Dùng dự báo thời tiết và mùa để chọn đồ cho từng ngày đi. |
| `backend/src/controllers/wishlist.controller.js` | Gợi ý mua món mùa hè hoặc món giữ ấm nếu tủ đồ thiếu. |
| `backend/src/controllers/cleanup.controller.js` | Dùng metadata mùa khi phân tích tủ đồ và nhóm món cần xem lại. |
| `backend/src/models/Taxonomy.js` | Cho phép admin quản lý taxonomy type `season`. |

### Frontend

| File | Vai trò |
|---|---|
| `frontend/src/i18n/options.js` | Danh sách option mùa dùng trong dropdown. |
| `frontend/src/i18n/translations.js` | Nhãn tiếng Việt/tiếng Anh cho mã mùa. |
| `frontend/src/pages/AddItem.jsx` | Hiển thị dropdown mùa khi duyệt metadata ảnh upload. |
| `frontend/src/pages/Wardrobe.jsx` | Lọc/xem item có metadata mùa. |
| `frontend/src/pages/Recommendation.jsx` | Hiển thị outfit được gợi ý theo thời tiết và ngữ cảnh. |
| `frontend/src/pages/PackingList.jsx` | Tạo vali theo ngày, điểm đến và dự báo thời tiết. |
| `frontend/src/pages/WardrobeReport.jsx` | Hiển thị báo cáo độ sẵn sàng theo mùa/thời tiết. |
| `frontend/src/pages/Wishlist.jsx` | Gợi ý món cần mua có trường mùa. |

## 4. Thiết kế dữ liệu

Trong `WardrobeItem`, trường mùa được khai báo như sau:

```js
season: { type: String, default: 'Bon mua' }
```

Các trường thường dùng chung với `season`:

```js
warmth_level: { type: Number, default: 2 },
material: { type: String, default: 'Chua ro' },
length: { type: String, default: 'Vua' },
category: { type: String, default: 'Tops' },
occasion: { type: String, default: 'Hang ngay' }
```

Lý do không chỉ dùng `season`:

- Một món mùa hè nhưng chất liệu dày vẫn có thể không phù hợp trời nóng.
- Một món bốn mùa nhưng `warmth_level` cao vẫn nên tránh khi nhiệt độ quá cao.
- Một món mùa đông nhưng là áo khoác mỏng có thể dùng được khi mưa hoặc trời mát.

Vì vậy, hệ thống kết hợp nhiều metadata:

- `season`
- `warmth_level`
- `material`
- `category`
- `length`
- `occasion`
- thời tiết hiện tại hoặc dự báo thời tiết

## 5. Upload và phân tích mùa

Khi user upload ảnh quần áo, backend gọi AI để phân tích metadata. Trong `upload.controller.js`, mùa là một trong các giá trị được AI trả về.

Backend giới hạn mùa hợp lệ bằng danh sách:

```js
['Bon mua', 'Xuan', 'Ha', 'Thu', 'Dong']
```

Nếu AI không phân tích được hoặc trả về sai định dạng, backend dùng default:

```js
season: 'Bon mua'
```

Sau khi AI trả metadata, frontend không lưu ngay. Người dùng được xem ảnh, xem trường `season`, sửa lại nếu cần, rồi mới bấm lưu vào tủ đồ. Đây là thiết kế quan trọng vì AI có thể nhầm mùa, đặc biệt với ảnh sản phẩm không có chất liệu rõ ràng.

## 6. Quản lý và chỉnh sửa mùa trong tủ đồ

Trong tủ đồ, mỗi item có thể được sửa metadata. Backend `wardrobe.controller.js` cho phép cập nhật trường `season` cùng các trường khác như category, style, occasion, material, fit, length, warmth level.

Trang tủ đồ cũng dùng metadata để:

- Tìm kiếm theo tên, category, style, occasion, màu hoặc mùa.
- Lọc item theo taxonomy.
- Hiển thị thống kê số món theo nhóm.

Việc lưu season ở cấp item giúp các chức năng phía sau không cần đoán lại mùa mỗi lần tạo outfit.

## 7. Dùng mùa trong gợi ý outfit

Trong chức năng Stylist AI, mùa là một phần của rule engine. Hệ thống không chỉ gửi prompt cho AI mà còn chấm điểm outfit bằng rule trước.

Các nguyên tắc chính:

- Trời nóng ưu tiên `Ha` và `Bon mua`.
- Trời nóng phạt món `Dong` hoặc món có `warmth_level` cao.
- Trời mát/lạnh ưu tiên `Thu`, `Dong` và `Bon mua`.
- Trời mưa ưu tiên món có thể layer, áo khoác mỏng hoặc món mùa thu/bốn mùa.
- Đi biển ưu tiên đồ thoáng, quần short, món mùa hè.
- Công sở ưu tiên món gọn, ít nổi bật, màu cân bằng.
- Thể thao ưu tiên đồ thoáng, nhẹ, phù hợp vận động.

Nếu hệ thống chọn outfit không phù hợp, phần giải thích sẽ nói lý do. Nếu tủ đồ quá ít hoặc thiếu món đúng ngữ cảnh, hệ thống có thể trả về gợi ý gần đúng kèm cảnh báo.

## 8. Dùng mùa trong Packing List

Packing List dùng `season` mạnh hơn vì nó cần dự báo theo từng ngày.

Luồng xử lý:

1. Người dùng nhập điểm đến, ngày bắt đầu và số ngày đi.
2. Backend lấy dự báo thời tiết cho điểm đến.
3. Với từng ngày, backend chọn outfit phù hợp từ tủ đồ.
4. Item được chấm điểm theo:
   - category,
   - season,
   - warmth level,
   - chất liệu,
   - độ dài,
   - ngữ cảnh chuyến đi,
   - thời tiết dự báo ngày đó.
5. Hệ thống gom checklist vali, giảm trùng lặp và thêm vật dụng dự phòng.

Ví dụ:

- Đi nơi nóng: ưu tiên áo mùa hè, quần short, chất liệu thoáng.
- Đi nơi mưa: cân nhắc áo khoác/lớp ngoài.
- Đi nơi lạnh: ưu tiên item mùa đông, mùa thu hoặc item có `warmth_level` cao.

## 9. Dùng mùa trong báo cáo tủ đồ

Trang báo cáo tủ đồ tính độ sẵn sàng theo thời tiết/mùa.

Các nhóm kiểm tra chính:

- `hotReady`: tủ có món mùa hè hoặc bốn mùa, độ ấm thấp.
- `rainReady`: tủ có món mùa thu/bốn mùa hoặc lớp ngoài phù hợp.
- `coldReady`: tủ có món mùa đông/mùa thu/bốn mùa với độ ấm đủ.

Từ đó hệ thống tính `seasonalScore`, giúp user biết tủ đồ có đủ linh hoạt cho thời tiết khác nhau không.

Báo cáo cũng phát hiện khoảng trống, ví dụ:

- Tủ đồ có nhiều món nhưng thiếu đồ mùa hè.
- Tủ đồ thiếu món bốn mùa.
- Tủ đồ thiếu lớp ngoài cho ngày mưa hoặc trời mát.

## 10. Dùng mùa trong Wishlist

Wishlist dùng mùa để đưa ra gợi ý mua sắm thực tế hơn.

Ví dụ:

- Nếu tủ đồ thiếu món mùa hè, hệ thống gợi ý áo linen hoặc áo thoáng nhẹ.
- Nếu tủ đồ thiếu món mùa lạnh, hệ thống gợi ý item giữ ấm nhẹ.
- Nếu thiếu giày, hệ thống ưu tiên giày bốn mùa để dễ phối.

Nhờ đó Wishlist không chỉ nói “bạn thiếu áo”, mà còn nói rõ nên mua loại nào, màu nào và mùa nào phù hợp.

## 11. Dùng mùa trong Admin Taxonomy

Admin có thể quản lý taxonomy `season` trong trang quản trị.

Mục đích:

- Giữ danh mục metadata nhất quán.
- Cho phép bật/tắt hoặc mở rộng nhóm mùa nếu cần.
- Tránh hard-code nhãn hiển thị rải rác ở nhiều nơi.

Tuy nhiên, logic cốt lõi vẫn dựa trên các mã mùa ổn định. Khi thay đổi taxonomy, cần đảm bảo không làm lệch các giá trị mà rule engine đang dùng.

## 12. PlantUML - Upload ảnh và lưu season

```plantuml
@startuml
actor User
participant "AddItem.jsx" as FE
participant "upload.controller.js" as Upload
database "WardrobeItem" as Wardrobe

User -> FE: Chọn ảnh quần áo
FE -> Upload: POST /api/upload/analyze
Upload -> Upload: Gọi AI phân tích metadata
Upload -> Upload: Chuẩn hóa season về danh sách hợp lệ
Upload --> FE: Metadata nháp gồm season
User -> FE: Sửa season nếu AI phân tích chưa đúng
FE -> Upload: POST /api/upload
Upload -> Wardrobe: create({ ..., season })
Wardrobe --> Upload: Item đã lưu
Upload --> FE: Lưu thành công
@enduml
```

## 13. PlantUML - Gợi ý outfit theo mùa và thời tiết

```plantuml
@startuml
actor User
participant "Recommendation.jsx" as FE
participant "recommendation.controller.js" as Controller
participant "weatherClient.js" as Weather
database "WardrobeItem" as Wardrobe

User -> FE: Chọn dịp hoặc nhập ngữ cảnh
FE -> Controller: POST /api/recommendation/generate
Controller -> Wardrobe: find({ userId })
Wardrobe --> Controller: Danh sách item có season
Controller -> Weather: Lấy thời tiết hiện tại
Weather --> Controller: Nhiệt độ, mưa, mô tả
Controller -> Controller: Chấm điểm theo season, warmth, occasion
Controller -> Controller: Chọn outfit phù hợp nhất
Controller --> FE: Outfit, điểm số, lý do gợi ý
FE --> User: Hiển thị outfit đề xuất
@enduml
```

## 14. PlantUML - Packing List theo dự báo thời tiết

```plantuml
@startuml
actor User
participant "PackingList.jsx" as FE
participant "packing.controller.js" as Controller
participant "weatherClient.js" as Weather
database "WardrobeItem" as Wardrobe

User -> FE: Nhập điểm đến, ngày đi, số ngày
FE -> Controller: POST /api/packing/generate
Controller -> Wardrobe: find({ userId })
Wardrobe --> Controller: Tủ đồ có season
Controller -> Weather: Lấy dự báo theo điểm đến
Weather --> Controller: Forecast từng ngày
loop Mỗi ngày trong chuyến đi
  Controller -> Controller: Chấm điểm item theo season + weather
  Controller -> Controller: Chọn outfit trong ngày
end
Controller -> Controller: Gom checklist vali
Controller --> FE: Kế hoạch outfit và checklist
FE --> User: Hiển thị vali gợi ý
@enduml
```

## 15. PlantUML - Báo cáo độ sẵn sàng theo mùa

```plantuml
@startuml
actor User
participant "WardrobeReport.jsx" as FE
participant "wardrobe.controller.js" as Controller
database "WardrobeItem" as Wardrobe

User -> FE: Mở trang Báo cáo
FE -> Controller: GET /api/wardrobe/report
Controller -> Wardrobe: find({ userId })
Wardrobe --> Controller: Items có season và warmth_level
Controller -> Controller: Tính hotReady, rainReady, coldReady
Controller -> Controller: Tính seasonalScore
Controller -> Controller: Phát hiện khoảng trống theo mùa
Controller --> FE: Báo cáo tủ đồ
FE --> User: Hiển thị điểm và gợi ý cải thiện
@enduml
```

## 16. Lý do thiết kế

Thiết kế hiện tại chọn cách lưu `season` trực tiếp trên từng item thay vì tạo bảng quan hệ riêng vì:

- Project là monolith nhẹ, không cần kiến trúc quá nặng.
- Một món đồ chỉ cần một mùa chính để phục vụ gợi ý MVP.
- Truy vấn gợi ý outfit và packing list đơn giản hơn.
- User có thể sửa metadata nhanh trên giao diện.
- Dễ giải thích trong đồ án: season là thuộc tính phân loại của item.

Nếu sau này mở rộng, có thể chuyển sang mô hình nhiều mùa cho một item, ví dụ:

```js
seasons: ['Ha', 'Bon mua']
```

Nhưng hiện tại một trường `season` là đủ hợp lý và dễ kiểm soát.

## 17. Hạn chế hiện tại

- Season là phân loại thô, không thay thế hoàn toàn dữ liệu thời tiết.
- Nếu AI phân tích sai mùa, user cần chỉnh thủ công trước khi lưu.
- Một số item có thể dùng nhiều mùa nhưng hiện chỉ lưu một mùa chính.
- Chưa có logic theo vùng khí hậu chi tiết, ví dụ miền Bắc lạnh hơn miền Trung.
- Chưa có thống kê lịch sử mặc theo mùa ở mức sâu.

## 18. Checklist test

1. Upload một ảnh quần áo mới.
2. Kiểm tra metadata có trường mùa.
3. Đổi mùa trước khi lưu.
4. Lưu item vào tủ đồ.
5. Vào tủ đồ, kiểm tra item giữ đúng mùa đã chọn.
6. Tạo outfit khi thời tiết nóng, kiểm tra hệ thống ưu tiên item `Ha` hoặc `Bon mua`.
7. Tạo packing list cho chuyến đi nhiều ngày, kiểm tra từng ngày có outfit theo dự báo.
8. Vào báo cáo tủ đồ, kiểm tra phần đánh giá độ sẵn sàng theo thời tiết/mùa.
9. Vào Wishlist, kiểm tra có gợi ý mua món mùa hè hoặc món giữ ấm nếu tủ đồ thiếu.
10. Vào admin dashboard, kiểm tra taxonomy “Mùa” vẫn hiển thị và quản lý được.
