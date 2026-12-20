# 09. Lookbook / Bộ sưu tập outfit

## 1. Mục tiêu chức năng

Chức năng Lookbook cho phép người dùng gom các outfit đã lưu vào những album theo bối cảnh sử dụng như đi học, đi làm, đi chơi, hẹn hò hoặc du lịch. Đây là lớp tổ chức phía trên lịch sử outfit: thay vì chỉ lưu từng outfit riêng lẻ, người dùng có thể tạo các bộ sưu tập có ý nghĩa sử dụng thực tế.

Trong phạm vi project hiện tại, Lookbook giải quyết các nhu cầu chính:

- Lưu outfit đẹp vào album để xem lại nhanh.
- Tổ chức outfit theo ngữ cảnh mặc đồ.
- Tách album mặc định và album tự tạo.
- Không để một outfit sai ngữ cảnh bị thêm nhầm vào album mặc định.
- Hiển thị album gọn gàng bằng ảnh đại diện thay vì nhồi toàn bộ outfit vào thẻ album.
- Khi chọn album, người dùng xem được toàn bộ outfit thuộc album đó ở vùng chi tiết.

Chức năng này không gọi AI trực tiếp. Dữ liệu đầu vào của Lookbook đến từ các outfit đã được lưu trong hệ thống, chủ yếu từ chức năng Stylist AI / gợi ý outfit.

## 2. Phạm vi hiện tại

Lookbook hiện hỗ trợ:

- Tạo tự động 5 album mặc định cho mỗi user khi user mở trang lần đầu:
  - Đi học.
  - Đi làm.
  - Đi chơi.
  - Hẹn hò.
  - Du lịch.
- Tạo album mới với tên, mô tả và màu đại diện.
- Liệt kê album của user đang đăng nhập.
- Chọn album để xem chi tiết.
- Thêm outfit đã lưu vào album.
- Xóa outfit khỏi album.
- Xóa album.
- Lọc outfit theo ngữ cảnh phù hợp với album mặc định.
- Album tự tạo không bị giới hạn ngữ cảnh.

Lookbook hiện chưa có:

- Chỉnh sửa album từ giao diện nếu UI chưa mở đầy đủ thao tác update.
- Chia sẻ album công khai.
- Xuất lookbook thành PDF hoặc ảnh.
- Phân trang server-side cho số lượng outfit lớn.

## 3. Các file liên quan

### Backend

- `backend/src/models/LookbookCollection.js`
  - Định nghĩa collection lưu album Lookbook.
  - Lưu `userId`, `name`, `slug`, `description`, `coverColor`, `outfitIds`.

- `backend/src/controllers/lookbook.controller.js`
  - Chứa toàn bộ nghiệp vụ Lookbook.
  - Tạo album mặc định.
  - Lọc outfit theo rule album.
  - Tạo, cập nhật, xóa album.
  - Thêm hoặc xóa outfit khỏi album.

- `backend/src/routes/lookbook.routes.js`
  - Khai báo các API route cho Lookbook.

- `backend/src/models/Outfit.js`
  - Lookbook tham chiếu đến outfit đã lưu.
  - Outfit chứa danh sách item, dịp mặc, điểm số và metadata gợi ý.

- `backend/src/models/WardrobeItem.js`
  - Được populate gián tiếp thông qua outfit để hiển thị ảnh món đồ.

### Frontend

- `frontend/src/pages/Lookbook.jsx`
  - Trang giao diện chính của Lookbook.
  - Hiển thị danh sách album, chi tiết album, outfit trong album và modal thêm outfit.

- `frontend/src/App.jsx`
  - Chứa điều hướng sidebar đến trang Lookbook.

- `frontend/src/App.jsx`
  - Khai báo route frontend cho trang Lookbook.

## 4. Thiết kế dữ liệu

### 4.1. Model LookbookCollection

File: `backend/src/models/LookbookCollection.js`

```js
{
  userId: String,
  name: String,
  slug: String,
  description: String,
  coverColor: String,
  outfitIds: [ObjectId ref Outfit],
  createdAt: Date,
  updatedAt: Date
}
```

Ý nghĩa từng trường:

- `userId`
  - Xác định album thuộc user nào.
  - Mọi truy vấn đều lọc theo `req.user._id`.
  - Đây là trường bảo vệ dữ liệu giữa các người dùng.

- `name`
  - Tên hiển thị của album.
  - Ví dụ: `Đi học`, `Đi làm`, `Hẹn hò`.

- `slug`
  - Mã ổn định của album.
  - Album mặc định dùng slug cố định như `di-hoc`, `di-lam`, `hen-ho`.
  - Album tự tạo được sinh slug từ tên bằng hàm `toSlug`.

- `description`
  - Mô tả ngắn cho album.
  - Dùng để giải thích album nên chứa kiểu outfit nào.

- `coverColor`
  - Màu đại diện cho album.
  - Giao diện dùng để tạo cảm giác album thời trang hơn.

- `outfitIds`
  - Danh sách outfit được lưu trong album.
  - Dữ liệu là ObjectId tham chiếu sang model `Outfit`.

### 4.2. Index dữ liệu

Model có index:

```js
lookbookCollectionSchema.index({ userId: 1, slug: 1 }, { unique: true });
```

Lý do thiết kế:

- Mỗi user chỉ có một album với cùng một slug.
- Hai user khác nhau vẫn có thể có album cùng tên hoặc cùng slug.
- Tránh tạo trùng album mặc định khi user mở trang nhiều lần.

## 5. Album mặc định

Backend định nghĩa danh sách album mặc định trong `lookbook.controller.js`.

| Album | Slug | Mô tả | Màu đại diện |
| --- | --- | --- | --- |
| Đi học | `di-hoc` | Những outfit gọn, sáng, dễ mặc cho ngày học hoặc thuyết trình. | `#38bdf8` |
| Đi làm | `di-lam` | Bộ đồ lịch sự, chỉn chu, phù hợp công sở và gặp khách hàng. | `#6366f1` |
| Đi chơi | `di-choi` | Outfit thoải mái, có điểm nhấn và lên hình tốt. | `#ec4899` |
| Hẹn hò | `hen-ho` | Look hài hòa, gọn gàng và tạo cảm giác dễ gần. | `#f43f5e` |
| Du lịch | `du-lich` | Album các set dễ xếp vali, hợp thời tiết và lịch trình. | `#14b8a6` |

Khi user mở trang Lookbook lần đầu, backend gọi `ensureDefaultCollections(userId)`. Nếu user chưa có album nào, hệ thống tạo toàn bộ album mặc định.

## 6. Rule gắn outfit vào album

### 6.1. Rule backend

File: `backend/src/controllers/lookbook.controller.js`

Backend có rule:

```js
const collectionOccasionRules = {
  'di-hoc': ['Hang ngay'],
  'di-lam': ['Cong so'],
  'di-choi': ['Di choi'],
  'hen-ho': ['Hen ho'],
  'du-lich': ['Di choi', 'Hang ngay', 'The thao']
};
```

Ý nghĩa:

- Album `Đi học` chỉ nhận outfit có dịp `Hang ngay`.
- Album `Đi làm` chỉ nhận outfit có dịp `Cong so`.
- Album `Đi chơi` chỉ nhận outfit có dịp `Di choi`.
- Album `Hẹn hò` chỉ nhận outfit có dịp `Hen ho`.
- Album `Du lịch` nhận outfit đi chơi, hằng ngày hoặc thể thao.
- Album tự tạo không nằm trong rule trên nên nhận mọi outfit đã lưu.

### 6.2. Hàm kiểm tra phù hợp

Backend dùng hàm `fitsCollection(outfit, collection)`.

Luồng logic:

1. Lấy danh sách occasion được phép theo `collection.slug`.
2. Nếu album không có rule, trả về `true`.
3. Nếu album có rule, kiểm tra `outfit.occasion` có nằm trong danh sách được phép không.

Điểm quan trọng:

- Backend là nơi kiểm tra cuối cùng.
- Frontend có rule tương tự để lọc UI cho dễ nhìn, nhưng không thay thế backend validation.
- Nếu frontend gửi sai, backend vẫn trả lỗi `400`.

## 7. API Lookbook

Các route được khai báo trong `backend/src/routes/lookbook.routes.js`.

### 7.1. Lấy danh sách album

```http
GET /api/lookbook
```

Controller: `listCollections`

Quy trình:

1. Xác định user từ `req.user._id`.
2. Đảm bảo user có album mặc định.
3. Lấy danh sách album của user.
4. Populate outfit trong album.
5. Populate item trong outfit.
6. Lọc outfit sai ngữ cảnh khỏi album mặc định.
7. Trả về danh sách album.

Response chính:

```json
{
  "collections": []
}
```

### 7.2. Tạo album

```http
POST /api/lookbook
```

Body:

```json
{
  "name": "Đi cafe cuối tuần",
  "description": "Outfit thoải mái, đẹp để lên hình",
  "coverColor": "#ec4899"
}
```

Controller: `createCollection`

Validation:

- `name` là bắt buộc.
- Slug được sinh từ name.
- Nếu user đã có album cùng slug, backend trả lỗi `400`.

Response thành công:

```json
{
  "collection": {},
  "message": "Đã tạo bộ sưu tập."
}
```

### 7.3. Cập nhật album

```http
PUT /api/lookbook/:id
```

Controller: `updateCollection`

Có thể cập nhật:

- `name`.
- `description`.
- `coverColor`.

Backend chỉ cập nhật album thuộc user hiện tại.

### 7.4. Thêm outfit vào album

```http
POST /api/lookbook/:id/outfits
```

Body:

```json
{
  "outfitId": "..."
}
```

Controller: `addOutfit`

Quy trình:

1. Tìm album theo `_id` và `userId`.
2. Tìm outfit theo `outfitId` và `userId`.
3. Nếu album không tồn tại, trả `404`.
4. Nếu outfit không tồn tại, trả `404`.
5. Nếu outfit không hợp rule album mặc định, trả `400`.
6. Nếu outfit chưa có trong album, thêm vào đầu danh sách.
7. Lưu album.
8. Trả về album đã populate.

Lý do dùng `unshift`:

- Outfit mới thêm sẽ xuất hiện trước trong album.
- Người dùng dễ thấy thao tác vừa thực hiện.

### 7.5. Xóa outfit khỏi album

```http
DELETE /api/lookbook/:id/outfits/:outfitId
```

Controller: `removeOutfit`

Quy trình:

1. Tìm album theo `_id` và `userId`.
2. Lọc bỏ `outfitId` khỏi `outfitIds`.
3. Lưu album.
4. Trả về album cập nhật.

### 7.6. Xóa album

```http
DELETE /api/lookbook/:id
```

Controller: `deleteCollection`

Chỉ xóa album thuộc user hiện tại.

## 8. Thiết kế frontend

File: `frontend/src/pages/Lookbook.jsx`

Trang Lookbook được chia thành các phần chính:

1. Header
   - Tên trang: `Bộ sưu tập outfit`.
   - Mô tả chức năng.
   - Nút làm mới.

2. Form tạo album
   - Nhập tên album.
   - Nhập mô tả.
   - Bấm `Tạo album`.

3. Danh sách album
   - Hiển thị album dạng danh sách dọc.
   - Mỗi album chỉ hiển thị ảnh đại diện của một vài outfit đầu tiên.
   - Không nhồi toàn bộ outfit vào thẻ album để tránh vỡ layout.

4. Chi tiết album
   - Hiển thị tên album, mô tả, số outfit.
   - Hiển thị toàn bộ outfit hợp lệ đang nằm trong album.
   - Có nút `Thêm outfit`.

5. Modal chọn outfit
   - Mở khi bấm `Thêm outfit`.
   - Chỉ hiển thị outfit đã lưu và phù hợp với album đang chọn.
   - Outfit đã có trong album sẽ không xuất hiện trong danh sách thêm.

## 9. Quy tắc hiển thị tiếng Việt

Frontend có `labelMap` để đổi mã dữ liệu nội bộ sang tiếng Việt có dấu.

Ví dụ:

| Mã dữ liệu | Hiển thị |
| --- | --- |
| `Tops` | Áo |
| `Bottoms` | Quần |
| `Outerwear` | Áo khoác |
| `Hang ngay` | Hằng ngày |
| `Cong so` | Công sở |
| `Di choi` | Đi chơi |
| `Hen ho` | Hẹn hò |
| `The thao` | Thể thao |
| `Trung tinh` | Trung tính |
| `Sang mau` | Sáng màu |
| `Toi mau` | Tối màu |

Điều này giúp database có thể giữ mã ổn định, còn giao diện vẫn hiển thị tiếng Việt rõ ràng.

## 10. Biểu đồ tuần tự: mở trang Lookbook

```plantuml
@startuml
actor "Người dùng" as User
participant "Lookbook.jsx" as FE
participant "GET /api/lookbook" as API
participant "lookbook.controller" as C
database "LookbookCollection" as L
database "Outfit" as O
database "WardrobeItem" as W

User -> FE: Mở trang Lookbook
FE -> API: GET /api/lookbook
API -> C: listCollections(req)
C -> L: countDocuments({ userId })

alt User chưa có album
  C -> L: insertMany(album mặc định)
end

C -> L: find({ userId }).sort({ createdAt: 1 })
C -> O: populate outfitIds
C -> W: populate items trong outfit
C -> C: filterCollectionOutfits(collection)
C --> API: { collections }
API --> FE: JSON
FE -> FE: Hiển thị danh sách album và album đang chọn
@enduml
```

## 11. Biểu đồ tuần tự: thêm outfit vào album

```plantuml
@startuml
actor "Người dùng" as User
participant "Lookbook.jsx" as FE
participant "POST /api/lookbook/:id/outfits" as API
participant "lookbook.controller" as C
database "LookbookCollection" as L
database "Outfit" as O

User -> FE: Chọn album và bấm Thêm outfit
FE -> API: POST { outfitId }
API -> C: addOutfit(req)
C -> L: findOne({ _id: id, userId })
C -> O: findOne({ _id: outfitId, userId })

alt Album hoặc outfit không tồn tại
  C --> API: 404
  API --> FE: Thông báo lỗi
else Outfit không hợp album mặc định
  C --> API: 400
  API --> FE: Thông báo outfit không hợp album
else Hợp lệ
  C -> L: unshift(outfitId) nếu chưa có
  C -> L: save()
  C -> L: populate outfitIds/items
  C --> API: collection + message
  API --> FE: JSON
  FE -> FE: Làm mới album và vùng chi tiết
end
@enduml
```

## 12. Bảo mật và phân quyền

Lookbook phụ thuộc vào middleware xác thực chung của backend.

Các nguyên tắc bảo mật hiện tại:

- Mỗi request dùng `req.user._id` để lọc dữ liệu.
- User chỉ xem được album của chính mình.
- User chỉ thêm được outfit của chính mình vào album của chính mình.
- Không truyền `userId` từ frontend để tránh giả mạo.
- Backend kiểm tra rule album trước khi thêm outfit.

## 13. Liên kết với các chức năng khác

Lookbook liên kết với:

- Stylist AI
  - Outfit sau khi được gợi ý và lưu sẽ xuất hiện trong lịch sử outfit.
  - Lookbook lấy danh sách outfit đã lưu từ API history để cho người dùng thêm vào album.

- Lịch sử outfit
  - Là nguồn dữ liệu outfit đã lưu.
  - Lookbook không tự tạo outfit mới.

- Tủ đồ
  - Outfit trong Lookbook vẫn tham chiếu về các món đồ trong tủ.
  - Nếu item có ảnh, Lookbook dùng ảnh đó để hiển thị đại diện.

- Báo cáo và Insight
  - Lookbook giúp chứng minh người dùng không chỉ upload đồ mà còn tổ chức outfit theo bối cảnh.
  - Về sau có thể dùng dữ liệu album để phân tích gu mặc.

## 14. Checklist kiểm thử

Nên kiểm thử các trường hợp sau:

1. User mới mở Lookbook lần đầu.
   - Kỳ vọng: hệ thống tự tạo 5 album mặc định.

2. Tạo album mới với tên hợp lệ.
   - Kỳ vọng: album xuất hiện trong danh sách.

3. Tạo album trùng tên.
   - Kỳ vọng: backend báo album đã tồn tại.

4. Thêm outfit công sở vào album Đi làm.
   - Kỳ vọng: thêm thành công.

5. Thêm outfit công sở vào album Đi học.
   - Kỳ vọng: bị chặn vì sai ngữ cảnh.

6. Thêm outfit vào album tự tạo.
   - Kỳ vọng: album tự tạo nhận mọi outfit đã lưu.

7. Xóa outfit khỏi album.
   - Kỳ vọng: outfit biến mất khỏi chi tiết album.

8. Album có nhiều outfit.
   - Kỳ vọng: thẻ album chỉ hiển thị ảnh đại diện gọn, không bị nhồi quá nhiều ảnh.

9. Bấm album khác.
   - Kỳ vọng: vùng chi tiết đổi đúng album và đúng outfit.

10. User A không xem được album của User B.
    - Kỳ vọng: API luôn lọc theo `req.user._id`.

## 15. Hạn chế và hướng nâng cấp

Hạn chế hiện tại:

- Chưa có chia sẻ album ra ngoài.
- Chưa có xuất album thành PDF, ảnh hoặc slide.
- Chưa có kéo thả để sắp xếp thứ tự outfit trong album.
- Chưa có cover album do người dùng chọn thủ công.
- Chưa có phân trang server-side nếu số outfit rất lớn.

Hướng nâng cấp hợp lý:

- Cho phép chọn outfit làm ảnh bìa album.
- Thêm chế độ xem album toàn màn hình.
- Xuất album thành ảnh tổng hợp để chia sẻ.
- Thêm tag cho album như `mùa hè`, `đi biển`, `công sở`.
- Gợi ý tự động album phù hợp sau khi lưu outfit.
