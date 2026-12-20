# 18. Taxonomy và danh mục metadata

## 1. Mục tiêu chức năng

Taxonomy là lớp dữ liệu dùng để chuẩn hóa các danh mục metadata trong hệ thống AI Stylist. Thay vì để các giá trị như loại đồ, phong cách, dịp mặc, nhóm màu, mùa, form dáng và họa tiết nằm rải rác trong code, hệ thống có một model riêng để admin quản lý tập trung.

Trong project hiện tại, taxonomy được quản lý trong trang admin. Đây là nền tảng để mở rộng hệ thống metadata về sau, giúp các dropdown, bộ lọc, rule engine và phân tích AI có cùng một bộ mã ổn định.

Điểm cần nói chính xác theo code hiện tại:

- Backend đã có model `Taxonomy`.
- Admin đã có API để tạo, xem và bật/tắt taxonomy.
- Admin Dashboard đã có giao diện quản lý taxonomy.
- Các màn hình upload/filter/rule hiện vẫn còn nhiều danh sách giá trị được khai báo trong code để đảm bảo app chạy nhẹ và ổn định.
- Taxonomy hiện đóng vai trò lớp chuẩn hóa dữ liệu quản trị, chưa phải mọi dropdown trong toàn bộ frontend đều đọc trực tiếp từ API taxonomy.

Cách thiết kế này phù hợp với giai đoạn đồ án vì vừa thể hiện được quy mô dữ liệu, vừa không làm kiến trúc bị nặng. Nếu muốn mở rộng sau, chỉ cần nối các dropdown đang hard-code sang API taxonomy.

## 2. Vì sao cần taxonomy

Một app stylist có rất nhiều metadata:

- Áo, quần, áo khoác, váy, giày, phụ kiện.
- Thường ngày, tối giản, đường phố, trang trọng, thể thao.
- Hằng ngày, công sở, đi chơi, hẹn hò, tiệc tùng.
- Trung tính, sáng màu, tối màu, pastel, nổi bật.
- Hè, mưa/lạnh, bốn mùa.
- Vừa vặn, ôm gọn, rộng thoải mái.
- Trơn, caro, sọc, họa tiết.

Nếu không chuẩn hóa, project dễ gặp các vấn đề:

- Cùng một ý nghĩa nhưng nhiều tên khác nhau, ví dụ `Áo`, `Tops`, `tops`.
- AI trả metadata không đồng nhất.
- Bộ lọc không khớp dữ liệu.
- Rule engine khó chấm điểm chính xác.
- Admin không thể mở rộng danh mục mà phải sửa code.

Taxonomy giải quyết vấn đề bằng cách lưu mỗi giá trị theo một `type` và `code` ổn định.

## 3. File liên quan

### Backend

| File | Vai trò |
| --- | --- |
| `backend/src/models/Taxonomy.js` | Định nghĩa schema taxonomy. |
| `backend/src/controllers/admin.controller.js` | Chứa hàm lấy, tạo và cập nhật taxonomy. |
| `backend/src/routes/admin.routes.js` | Khai báo API taxonomy trong nhóm admin. |
| `backend/src/models/AuditLog.js` | Ghi log khi admin tạo hoặc cập nhật taxonomy. |

### Frontend

| File | Vai trò |
| --- | --- |
| `frontend/src/pages/AdminDashboard.jsx` | Giao diện quản lý taxonomy trong trang admin. |
| `frontend/src/context/AuthContext.jsx` | Cung cấp token để gọi API admin. |
| `frontend/src/components/Navbar.jsx` | Cho admin truy cập trang quản trị. |

### Các phần liên quan về mặt nghiệp vụ

| Nhóm chức năng | Liên hệ với taxonomy |
| --- | --- |
| Upload và phân tích quần áo | Metadata quần áo cần khớp nhóm category/style/color/season/fit/pattern. |
| Quản lý tủ đồ | Bộ lọc tủ đồ dựa trên category, style, occasion, color. |
| Stylist AI | Rule engine và scoring cần hiểu category/style/occasion/color. |
| Packing List | Chọn outfit theo ngày cần biết mùa, thời tiết, loại đồ. |
| Dọn tủ | Phát hiện nhóm trùng dựa vào category, style, color family. |
| Báo cáo tủ đồ | Tính cấu trúc tủ đồ theo category, màu và style. |

## 4. Model dữ liệu

File `backend/src/models/Taxonomy.js` định nghĩa schema như sau:

| Trường | Kiểu dữ liệu | Ý nghĩa |
| --- | --- | --- |
| `type` | String enum | Nhóm taxonomy, ví dụ `category`, `style`, `occasion`. |
| `code` | String | Mã dữ liệu ổn định. |
| `label.vi` | String | Tên tiếng Việt hiển thị. |
| `label.en` | String | Tên tiếng Anh hiển thị. |
| `description.vi` | String | Mô tả tiếng Việt. |
| `description.en` | String | Mô tả tiếng Anh. |
| `sortOrder` | Number | Thứ tự hiển thị. |
| `isActive` | Boolean | Bật/tắt taxonomy. |
| `createdBy` | String | ID admin tạo taxonomy. |
| `createdAt` | Date | Ngày tạo. |
| `updatedAt` | Date | Ngày cập nhật. |

Schema có unique index:

```js
TaxonomySchema.index({ type: 1, code: 1 }, { unique: true });
```

Điều này có nghĩa là trong cùng một `type`, mỗi `code` chỉ được tồn tại một lần. Ví dụ không thể có hai taxonomy cùng là `category` và cùng code `Tops`.

## 5. Các nhóm taxonomy hiện có

Frontend `AdminDashboard.jsx` khai báo các nhóm taxonomy admin có thể quản lý:

| Type | Tên hiển thị | Ý nghĩa |
| --- | --- | --- |
| `category` | Loại đồ | Áo, quần, áo khoác, váy, giày, phụ kiện. |
| `style` | Phong cách | Thường ngày, trang trọng, đường phố, tối giản, thể thao. |
| `occasion` | Dịp mặc | Đi học, đi làm, đi chơi, hẹn hò, tiệc tùng. |
| `color_family` | Nhóm màu | Trung tính, sáng màu, tối màu, pastel, nổi bật. |
| `season` | Mùa | Hè, mưa/lạnh, bốn mùa. |
| `fit` | Form dáng | Vừa vặn, ôm gọn, rộng thoải mái. |
| `pattern` | Họa tiết | Trơn, caro, sọc, họa tiết. |

Các type này đủ bao phủ những metadata chính mà hệ thống đang dùng khi upload quần áo, lọc tủ đồ, gợi ý outfit, dọn tủ và báo cáo.

## 6. API taxonomy

Các API taxonomy nằm trong nhóm admin:

| Method | Endpoint | Mục đích |
| --- | --- | --- |
| `GET` | `/api/admin/taxonomies` | Lấy toàn bộ taxonomy. |
| `GET` | `/api/admin/taxonomies?type=category` | Lấy taxonomy theo một type cụ thể. |
| `POST` | `/api/admin/taxonomies` | Tạo taxonomy mới. |
| `PUT` | `/api/admin/taxonomies/:id` | Cập nhật label, mô tả, sortOrder hoặc trạng thái. |

### Body tạo taxonomy

```json
{
  "type": "category",
  "code": "Tops",
  "label": {
    "vi": "Áo",
    "en": "Tops"
  },
  "description": {
    "vi": "Các món mặc phần trên",
    "en": "Upper-body garments"
  },
  "sortOrder": 0
}
```

Trong UI hiện tại, form tạo taxonomy nhập các trường chính:

- Type đang chọn.
- Code.
- Tên tiếng Việt.
- Thứ tự.

Backend tự bổ sung:

- `label.en` mặc định bằng `code` nếu không truyền.
- `description.vi` và `description.en` mặc định rỗng nếu không truyền.
- `createdBy` lấy từ `req.user._id`.

## 7. Luồng lấy danh mục taxonomy

```plantuml
@startuml
actor Admin
participant "AdminDashboard.jsx" as FE
participant "admin.routes.js" as Route
participant "admin.controller.js" as Controller
database "Taxonomy" as TaxonomyDB

Admin -> FE: Mở trang Quản trị
FE -> Route: GET /api/admin/taxonomies
Route -> Route: verifyToken + requireAdmin
Route -> Controller: getTaxonomies(req, res)
Controller -> TaxonomyDB: find(query).sort(type, sortOrder, code)
TaxonomyDB --> Controller: Danh sách taxonomy
Controller --> Route: { taxonomies }
Route --> FE: JSON
FE --> Admin: Hiển thị nhóm taxonomy và danh sách theo type
@enduml
```

## 8. Luồng tạo taxonomy

```plantuml
@startuml
actor Admin
participant "AdminDashboard.jsx" as FE
participant "admin.controller.js" as Controller
database "Taxonomy" as TaxonomyDB
database "AuditLog" as LogDB

Admin -> FE: Chọn type và nhập code, tên tiếng Việt
FE -> Controller: POST /api/admin/taxonomies\n{ type, code, label.vi, sortOrder }
Controller -> TaxonomyDB: Tạo taxonomy
TaxonomyDB --> Controller: Taxonomy mới
Controller -> LogDB: Ghi create_taxonomy
Controller --> FE: { taxonomy }
FE --> Admin: Thêm vào danh sách đang xem

alt Trùng type + code
  TaxonomyDB --> Controller: Duplicate key error 11000
  Controller --> FE: 409 Code danh mục đã tồn tại
  FE --> Admin: Hiển thị lỗi
end
@enduml
```

## 9. Luồng bật/tắt taxonomy

```plantuml
@startuml
actor Admin
participant "AdminDashboard.jsx" as FE
participant "admin.controller.js" as Controller
database "Taxonomy" as TaxonomyDB
database "AuditLog" as LogDB

Admin -> FE: Bấm bật/tắt taxonomy
FE -> Controller: PUT /api/admin/taxonomies/:id\n{ isActive: false }
Controller -> TaxonomyDB: findByIdAndUpdate(id, payload)
TaxonomyDB --> Controller: Taxonomy đã cập nhật
Controller -> LogDB: Ghi update_taxonomy
Controller --> FE: { taxonomy }
FE --> Admin: Cập nhật trạng thái Đang dùng/Tạm tắt
@enduml
```

## 10. Thiết kế giao diện quản lý taxonomy

Trong `AdminDashboard.jsx`, taxonomy được đặt ở phần “Quản lý danh mục”.

Giao diện gồm hai vùng:

1. Danh sách nhóm taxonomy.
2. Form và danh sách item thuộc nhóm đang chọn.

Danh sách nhóm giúp admin chọn đúng loại danh mục trước khi tạo hoặc bật/tắt. Mỗi nhóm hiển thị:

- Tên nhóm.
- Gợi ý nội dung của nhóm.
- Số lượng taxonomy active trong nhóm.

Khi admin chọn một nhóm, vùng bên phải hiển thị:

- Type đang xem.
- Form tạo taxonomy mới.
- Danh sách taxonomy thuộc nhóm đó.
- Nút bật/tắt trạng thái.

Cách tổ chức này tốt hơn việc rải toàn bộ taxonomy thành một danh sách dài vì admin không bị lẫn category với style, occasion hoặc color family.

## 11. Quan hệ với metadata quần áo

Mỗi món đồ trong tủ đồ có metadata như:

- `category`
- `style`
- `occasion`
- `color_family`
- `season`
- `fit`
- `pattern`

Taxonomy đóng vai trò định nghĩa danh mục chuẩn cho các trường này.

Ví dụ:

| Metadata item | Taxonomy tương ứng |
| --- | --- |
| `category = Tops` | `type = category`, `code = Tops`, `label.vi = Áo` |
| `category = Bottoms` | `type = category`, `code = Bottoms`, `label.vi = Quần` |
| `style = Casual` | `type = style`, `code = Casual`, `label.vi = Thường ngày` |
| `color_family = Neutral` | `type = color_family`, `code = Neutral`, `label.vi = Trung tính` |

Trong dữ liệu hiện tại, một số code là tiếng Anh hoặc dạng legacy như `Tops`, `Bottoms`, `Casual`, `Minimalist`. Đây là chuyện bình thường trong giai đoạn phát triển vì AI và rule engine cần mã ổn định, còn giao diện có thể hiển thị nhãn tiếng Việt.

## 12. Ràng buộc và giới hạn hiện tại

Những gì đã có:

- Có collection taxonomy riêng.
- Có API admin để quản lý taxonomy.
- Có giao diện admin để xem theo nhóm, tạo mới và bật/tắt.
- Có unique index chống trùng `type + code`.
- Có audit log khi tạo/cập nhật.

Những gì chưa tự động hóa toàn bộ:

- Không phải mọi dropdown upload/filter đều đọc trực tiếp từ API taxonomy.
- Một số màn hình vẫn dùng danh sách giá trị trong code để giữ app nhẹ và tránh lỗi phụ thuộc dữ liệu admin.
- Chưa có màn hình sửa đầy đủ label/mô tả taxonomy, hiện thao tác chính là tạo và bật/tắt.

Đây không phải lỗi kiến trúc. Đây là bước trung gian hợp lý: trước tiên có lớp dữ liệu chuẩn, sau đó mới migration dần các dropdown sang taxonomy nếu project cần mở rộng.

## 13. Hướng nâng cấp sau

Nếu muốn biến taxonomy thành nguồn dữ liệu duy nhất cho toàn hệ thống, có thể làm theo các bước:

1. Thêm API public hoặc user-safe để đọc taxonomy active.
2. Tạo hook frontend như `useTaxonomies(type)`.
3. Thay các mảng option hard-code trong upload, wardrobe filter, recommendation và packing list bằng taxonomy active.
4. Viết script migration để chuẩn hóa dữ liệu legacy.
5. Cho admin sửa label tiếng Việt, label tiếng Anh, mô tả và sortOrder bằng modal.
6. Thêm trường `synonyms` để map output AI như `shirt`, `top`, `áo thun` về cùng một code.
7. Rule engine chỉ đọc code, UI chỉ hiển thị label.

## 14. Checklist kiểm thử

Khi test taxonomy, cần kiểm tra:

- Admin vào trang Quản trị thấy phần Quản lý danh mục.
- Chọn từng nhóm taxonomy thì danh sách bên phải thay đổi đúng.
- Tạo taxonomy mới với code hợp lệ thành công.
- Tạo taxonomy trùng code trong cùng type bị báo lỗi.
- Tạo cùng code ở type khác vẫn hợp lệ nếu nghiệp vụ cho phép.
- Tắt taxonomy thì trạng thái đổi sang tạm tắt.
- Bật lại taxonomy thì trạng thái đổi sang đang dùng.
- Sau khi refresh trang, taxonomy vẫn còn trong database.
- Audit log có ghi thao tác tạo/cập nhật taxonomy.

