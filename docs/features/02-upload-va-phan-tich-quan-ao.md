# Nhóm chức năng 2: Upload và phân tích quần áo

## 1. Mục tiêu chức năng

Nhóm chức năng này cho phép người dùng thêm quần áo vào tủ đồ bằng ảnh. Người dùng có thể chọn ảnh từ thư viện, chụp ảnh, hoặc kéo thả ảnh vào giao diện. Hệ thống hỗ trợ tối đa 3 ảnh mỗi lượt để giữ trải nghiệm nhẹ và tránh gọi AI quá nhiều.

Điểm quan trọng của chức năng này là không lưu ảnh ngay lập tức sau khi chọn. Ảnh được đưa vào hàng duyệt metadata trước:

1. Frontend hiển thị preview ảnh.
2. Backend gọi AI vision để phân tích metadata.
3. AI trả nháp các trường như loại đồ, style, dịp mặc, nhóm màu, chất liệu, mùa, form, độ dài, độ ấm.
4. Người dùng được chỉnh lại toàn bộ dropdown hoặc field thủ công.
5. Chỉ khi bấm lưu, item mới được tạo trong tủ đồ.

Cách làm này phù hợp với sản phẩm AI Stylist vì AI có thể sai khi đọc ảnh. Người dùng luôn có quyền duyệt lại trước khi metadata trở thành dữ liệu chính thức.

## 2. Phạm vi hiện tại

### 2.1. Đã có trong project

- Chọn ảnh từ thư viện.
- Chụp ảnh bằng input camera trên trình duyệt hỗ trợ.
- Kéo thả ảnh vào vùng upload.
- Batch tối đa 3 ảnh mỗi lượt.
- Hỗ trợ định dạng ảnh: JPEG, PNG, WEBP, AVIF.
- File tối đa 5MB.
- Phân tích AI qua Groq vision nếu có API key.
- Xoay vòng nhiều Groq key để giảm lỗi rate limit.
- Chuyển AVIF sang JPEG trước khi gửi AI vision.
- Fallback metadata thủ công nếu AI lỗi hoặc không có key.
- UI hàng duyệt metadata cho từng ảnh.
- Cho user chỉnh các trường AI trả về trước khi lưu.
- Lưu ảnh vào `backend/uploads`.
- Tạo bản ghi `WardrobeItem` trong MongoDB.
- Tạo `image_hash` dạng dHash 64-bit cho ảnh local sau khi lưu để Dọn tủ có thể phát hiện ảnh gần trùng; nếu hash lỗi thì upload vẫn thành công và chỉ bỏ qua tín hiệu này.
- Ảnh được phục vụ public qua `/uploads/<filename>`.

### 2.2. Chưa làm hoặc chưa phải trọng tâm

- Chưa upload lên cloud storage như Cloudinary/S3.
- Chưa xóa nền ảnh bằng AI local.
- Chưa vector embedding hoặc duplicate detection bằng vector search.
- Chưa xử lý batch AI song song quy mô lớn.
- Chưa auto crop sản phẩm sau upload.
- Chưa OCR thương hiệu hoặc giá tiền.

## 3. Thiết kế tổng thể

Chức năng upload được thiết kế thành hai bước API riêng biệt:

1. **Phân tích ảnh tạm thời**
   - Endpoint: `POST /api/upload/analyze`.
   - Nhận một ảnh trong memory.
   - Gọi Groq vision để lấy metadata.
   - Không lưu ảnh vào tủ đồ.
   - Trả kết quả phân tích cho frontend.

2. **Lưu item chính thức**
   - Endpoint: `POST /api/upload`.
   - Nhận ảnh và metadata đã được người dùng duyệt.
   - Lưu file vào thư mục `backend/uploads`.
   - Tạo dHash ảnh local bằng `imageHash.service.js` nếu ảnh đọc được.
   - Tạo bản ghi `WardrobeItem`, gồm `image_hash` khi có.

Việc tách hai bước này giúp tránh tình trạng ảnh bị lưu vào tủ đồ khi AI chưa phân tích xong hoặc người dùng chưa đồng ý metadata.

## 4. File liên quan

| Khu vực | File | Vai trò |
|---|---|---|
| Backend entry | `backend/server.js` | Gắn `/uploads` static, gắn upload route dưới `/api` và `requireAuth`. |
| Upload route | `backend/src/routes/upload.routes.js` | Khai báo `/upload/analyze` và `/upload`. |
| Upload controller | `backend/src/controllers/upload.controller.js` | Multer config, validate ảnh, gọi AI, normalize metadata, lưu item. |
| Groq client | `backend/src/services/groqClient.js` | Quản lý nhiều Groq key, xoay vòng khi lỗi limit/quota. |
| Wardrobe model | `backend/src/models/WardrobeItem.js` | Schema item tủ đồ. |
| Add item page | `frontend/src/pages/AddItem.jsx` | Trang thêm đồ riêng, bảo vệ đăng nhập/onboarding. |
| Upload UI | `frontend/src/components/UploadBox.jsx` | UI chọn ảnh, preview, AI analysis, chỉnh metadata, lưu item. |
| Gọi API frontend | `frontend/src/components/UploadBox.jsx` | Component hiện gọi backend trực tiếp bằng `axios`. |
| Metadata labels | `frontend/src/i18n/options.js` | Mapping code metadata sang label tiếng Việt có dấu trên UI. |
| Label helper | `frontend/src/utils/metadataLabels.js` | Hỗ trợ hiển thị metadata thân thiện. |

## 5. Mô hình dữ liệu

Model: `backend/src/models/WardrobeItem.js`

Collection: `wardrobeitems`

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `userId` | String | Chủ sở hữu item. Mọi item đều gắn với user hiện tại. |
| `originalName` | String | Tên file gốc khi upload. |
| `image_url` | String | URL ảnh đã lưu trong backend, dạng `/uploads/...` hoặc URL đầy đủ local backend. |
| `image_hash` | String | dHash 64-bit của ảnh local. Không dùng để nhận diện người/nhãn hiệu; chỉ dùng nội bộ để so ảnh rất giống trong Dọn tủ. |
| `category` | String | Loại đồ: `Tops`, `Bottoms`, `Outerwear`, `Dresses`, `Shoes`, `Accessories`. |
| `hex_colors` | String[] | Danh sách màu chính dạng hex, ví dụ `#111827`. |
| `detected_tags` | String[] | Tag AI phát hiện hoặc tag metadata phụ. |
| `pattern` | String | Họa tiết: `Tron`, `Ke soc`, `Caro`, `Cham bi`, `Hoa tiet`. |
| `season` | String | Mùa phù hợp: `Bon mua`, `Xuan`, `Ha`, `Thu`, `Dong`. |
| `occasion` | String | Dịp mặc mặc định: `Hang ngay`, `Cong so`, `Di choi`, `Hen ho`, `Tiec tung`, `The thao`. |
| `material` | String | Chất liệu, ví dụ `Vải cotton`, `Denim`, `Len`. |
| `style` | String | Phong cách: `Casual`, `Formal`, `Streetwear`, `Minimalist`, `Sporty`, `Vintage`. |
| `fit` | String | Form: `Regular`, `Slim-fit`, `Oversized`, `Relaxed`. |
| `length` | String | Độ dài: `Ngan`, `Vua`, `Dai`. |
| `warmth_level` | Number | Độ ấm từ 1 đến 5. Dùng cho thời tiết/gợi ý/packing. |
| `color_family` | String | Nhóm màu: `Trung tinh`, `Sang mau`, `Toi mau`, `Pastel`, `Noi bat`. |
| `isFavorite` | Boolean | Đánh dấu yêu thích. |
| `metadata_source` | String | `manual` hoặc `imported`. `imported` nghĩa là metadata xuất phát từ AI và đã được user duyệt. |
| `last_worn_date` | Date | Ngày mặc gần nhất, dùng cho lịch mặc và báo cáo. |
| `createdAt` | Date | Ngày tạo item. |

Ghi chú quan trọng: database hiện lưu nhiều metadata theo code ổn định không dấu như `Hang ngay`, `Trung tinh`, `Bon mua`. UI sẽ map sang tiếng Việt có dấu, ví dụ `Hằng ngày`, `Trung tính`, `Bốn mùa`. Cách này giúp filter/rule engine ổn định hơn, đồng thời vẫn hiển thị đẹp cho người dùng.

## 6. API liên quan

Các route upload được gắn dưới `/api` và đi qua `requireAuth`, nên mọi request đều cần JWT.

### 6.1. Phân tích ảnh

```http
POST /api/upload/analyze
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

Form data:

| Field | Kiểu | Bắt buộc | Ý nghĩa |
|---|---|---|---|
| `image` | File | Có | Một ảnh cần AI phân tích. |

Response thành công:

```json
{
  "status": "success",
  "analysis": {
    "category": "Tops",
    "style": "Casual",
    "occasion": "Hang ngay",
    "color_family": "Trung tinh",
    "hex_color": "#111827",
    "pattern": "Tron",
    "season": "Bon mua",
    "material": "Vải cotton",
    "fit": "Regular",
    "length": "Vua",
    "warmth_level": 2,
    "tags": ["ao", "cotton"],
    "confidence": 0.95,
    "note": "Áo thun cotton màu trung tính, dễ phối hằng ngày.",
    "source": "groq"
  }
}
```

Nếu AI lỗi hoặc không có key, backend vẫn trả metadata fallback để user nhập thủ công:

```json
{
  "status": "fallback",
  "analysis": {
    "category": "Tops",
    "confidence": 0.4,
    "source": "fallback"
  }
}
```

### 6.2. Lưu item vào tủ đồ

```http
POST /api/upload
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

Form data:

| Field | Kiểu | Bắt buộc | Ý nghĩa |
|---|---|---|---|
| `images` | File[] | Có | Tối đa 3 ảnh, nhưng UI hiện lưu từng item sau khi duyệt. |
| `category` | String | Không | Loại đồ đã duyệt. |
| `style` | String | Không | Phong cách đã duyệt. |
| `occasion` | String | Không | Dịp mặc đã duyệt. |
| `color_family` | String | Không | Nhóm màu đã duyệt. |
| `hex_color` | String | Không | Màu chính dạng hex. |
| `pattern` | String | Không | Họa tiết. |
| `season` | String | Không | Mùa. |
| `material` | String | Không | Chất liệu. |
| `fit` | String | Không | Form. |
| `length` | String | Không | Độ dài. |
| `warmth_level` | Number | Không | Độ ấm. |
| `metadata_source` | String | Không | `manual` hoặc `imported`. |

Response:

```json
{
  "message": "Upload hoan tat",
  "results": [
    {
      "_id": "...",
      "userId": "...",
      "image_url": "http://localhost:5000/uploads/...",
      "category": "Tops"
    }
  ]
}
```

## 7. Luồng frontend

Trang thêm đồ nằm ở `frontend/src/pages/AddItem.jsx`, render component chính `UploadBox`.

Luồng thao tác:

1. User mở trang thêm đồ.
2. User chọn tối đa 3 ảnh.
3. `UploadBox` tạo object preview cho mỗi ảnh.
4. Với định dạng được AI hỗ trợ, frontend gọi `/api/upload/analyze`.
5. UI hiện trạng thái phân tích.
6. Khi có kết quả, UI đổ dữ liệu vào dropdown/text field.
7. User chỉnh lại nếu AI nhận diện sai.
8. User bấm `Lưu món này`.
9. Frontend gọi `/api/upload`.
10. Backend lưu file và tạo `WardrobeItem`.
11. Frontend xóa ảnh đó khỏi hàng chờ và refresh tủ đồ.

```plantuml
@startuml
actor "Người dùng" as User
participant "UploadBox.jsx" as FE
participant "POST /api/upload/analyze" as AnalyzeAPI
participant "upload.controller" as Controller
participant "Groq Vision" as Groq
participant "POST /api/upload" as SaveAPI
database "MongoDB wardrobeitems" as DB
collections "backend/uploads" as Files

User -> FE: Chọn hoặc kéo thả ảnh
FE -> FE: Tạo preview, đưa vào hàng duyệt
FE -> AnalyzeAPI: Gửi ảnh để phân tích
AnalyzeAPI -> Controller: analyzeUploadImage()
Controller -> Groq: Gửi ảnh + prompt JSON metadata
Groq --> Controller: JSON metadata
Controller -> Controller: normalizeAnalysis()
Controller --> FE: analysis
FE -> User: Hiển thị dropdown để chỉnh metadata
User -> FE: Chỉnh metadata và bấm Lưu món này
FE -> SaveAPI: Gửi ảnh + metadata đã duyệt
SaveAPI -> Controller: uploadImages()
Controller -> Files: Lưu file ảnh
Controller -> DB: Tạo WardrobeItem
DB --> Controller: Item đã lưu
Controller --> FE: results
FE -> User: Xóa item khỏi hàng chờ, tủ đồ được cập nhật
@enduml
```

## 8. Luồng backend phân tích AI

Backend xử lý ảnh bằng `analyzeClothingImage` trong `upload.controller.js`.

Các bước chính:

1. Kiểm tra có file hay không.
2. Kiểm tra MIME type thuộc nhóm ảnh hợp lệ.
3. Nếu không có Groq key, trả fallback.
4. Nếu ảnh là AVIF, dùng `sharp` chuyển sang JPEG vì một số provider vision không ổn định với AVIF.
5. Tạo data URL ảnh.
6. Gọi `withGroqRotation`.
7. Prompt yêu cầu model trả JSON duy nhất theo enum cố định.
8. Parse JSON.
9. Chuẩn hóa metadata:
   - Field enum sai thì fallback.
   - `hex_color` sai format thì fallback.
   - `warmth_level` ép về 1-5.
   - `confidence` ép về 0-1.
   - `tags` tối đa 8 tag.
   - `note` cắt tối đa 160 ký tự.

```plantuml
@startuml
participant "upload.controller" as Controller
participant "sharp" as Sharp
participant "groqClient.withGroqRotation" as Rotation
participant "Groq Vision Model" as Groq

Controller -> Controller: Nhận file trong memory
Controller -> Controller: Validate MIME + size
alt Không có Groq key
  Controller --> Controller: Trả defaultAnalysis
else Có Groq key
  alt File AVIF
    Controller -> Sharp: Chuyển AVIF sang JPEG
    Sharp --> Controller: Buffer JPEG
  end
  Controller -> Controller: Tạo data URL
  Controller -> Rotation: Gọi operation với key hiện tại
  Rotation -> Groq: chat.completions.create()
  alt Key bị limit/lỗi tạm thời
    Rotation -> Rotation: Chuyển sang key tiếp theo
    Rotation -> Groq: Gọi lại
  end
  Groq --> Rotation: JSON text
  Rotation --> Controller: Completion
  Controller -> Controller: Parse JSON
  Controller -> Controller: normalizeAnalysis()
end
@enduml
```

## 9. Danh mục metadata hợp lệ

Backend chỉ nhận các giá trị ổn định dưới đây để tránh AI trả metadata lộn xộn.

### 9.1. Loại đồ

| Code | Hiển thị tiếng Việt |
|---|---|
| `Tops` | Áo |
| `Bottoms` | Quần |
| `Outerwear` | Áo khoác |
| `Dresses` | Váy |
| `Shoes` | Giày |
| `Accessories` | Phụ kiện |

### 9.2. Phong cách

| Code | Hiển thị tiếng Việt |
|---|---|
| `Casual` | Thường ngày |
| `Formal` | Trang trọng |
| `Streetwear` | Đường phố |
| `Minimalist` | Tối giản |
| `Sporty` | Thể thao |
| `Vintage` | Cổ điển |

### 9.3. Dịp mặc

| Code | Hiển thị tiếng Việt |
|---|---|
| `Hang ngay` | Hằng ngày |
| `Cong so` | Công sở |
| `Di choi` | Đi chơi |
| `Hen ho` | Hẹn hò |
| `Tiec tung` | Tiệc tùng |
| `The thao` | Thể thao |

### 9.4. Nhóm màu

| Code | Hiển thị tiếng Việt |
|---|---|
| `Trung tinh` | Trung tính |
| `Sang mau` | Sáng màu |
| `Toi mau` | Tối màu |
| `Pastel` | Pastel |
| `Noi bat` | Nổi bật |

### 9.5. Họa tiết

| Code | Hiển thị tiếng Việt |
|---|---|
| `Tron` | Trơn |
| `Ke soc` | Kẻ sọc |
| `Caro` | Caro |
| `Cham bi` | Chấm bi |
| `Hoa tiet` | Họa tiết |

### 9.6. Mùa

| Code | Hiển thị tiếng Việt |
|---|---|
| `Bon mua` | Bốn mùa |
| `Xuan` | Xuân |
| `Ha` | Hạ |
| `Thu` | Thu |
| `Dong` | Đông |

### 9.7. Form và độ dài

| Nhóm | Code | Hiển thị tiếng Việt |
|---|---|---|
| Form | `Regular` | Vừa vặn |
| Form | `Slim-fit` | Ôm gọn |
| Form | `Oversized` | Rộng |
| Form | `Relaxed` | Rộng thoải mái |
| Độ dài | `Ngan` | Ngắn |
| Độ dài | `Vua` | Vừa |
| Độ dài | `Dai` | Dài |

## 10. Tại sao batch giới hạn 3 ảnh?

Project chủ động giới hạn 3 ảnh mỗi lượt vì:

- Giữ UI hàng duyệt metadata không bị rối.
- Giảm số lần gọi AI liên tiếp.
- Tránh vượt rate limit Groq khi user thêm nhiều ảnh.
- Phù hợp với luồng demo đồ án: thêm vài món, kiểm tra metadata, lưu vào tủ.
- Giúp người dùng thật có thời gian chỉnh từng item thay vì bị ngập bởi quá nhiều form.

Nếu sau này muốn nhập hàng loạt 20-50 ảnh, nên thiết kế thêm job queue riêng. Nhưng trong MVP hiện tại, queue nặng như Redis/BullMQ đã bị loại để giữ kiến trúc nhẹ.

## 11. Xử lý lỗi và fallback

### 11.1. File không hợp lệ

Nếu file không phải ảnh hoặc vượt giới hạn, multer/controller sẽ từ chối. Frontend cũng lọc trước bằng MIME type `image/*`.

### 11.2. AI lỗi

Các trường hợp AI lỗi:

- Không có Groq key.
- Groq key bị rate limit.
- Provider trả lỗi tạm thời.
- Model trả text không parse được JSON.
- Ảnh khó đọc.

Khi đó backend trả fallback metadata thay vì làm hỏng luồng thêm đồ. User vẫn có thể nhập thủ công.

### 11.3. AVIF

Frontend cho phép chọn AVIF. Backend chuyển AVIF sang JPEG trước khi gửi vision để tăng độ tương thích với provider. File lưu cuối cùng vẫn là file user upload qua endpoint lưu item.

### 11.4. Groq key rotation

`groqClient.js` hỗ trợ nhiều key qua biến môi trường. Nếu một key bị limit hoặc lỗi tạm thời, backend thử key tiếp theo. Cơ chế này giúp demo ổn định hơn nhưng không nên coi là thay thế cho quản lý quota production.

## 12. Cách kiểm thử gợi ý

### 12.1. Test upload ảnh thường

1. Đăng nhập user.
2. Mở trang tủ đồ hoặc bấm nút camera thêm đồ.
3. Chọn một ảnh JPEG/PNG/WEBP.
4. Kiểm tra ảnh xuất hiện trong hàng duyệt.
5. Chờ AI điền metadata.
6. Chỉnh một vài dropdown.
7. Bấm `Lưu món này`.
8. Kiểm tra item xuất hiện trong tủ đồ.

### 12.2. Test batch 3 ảnh

1. Chọn cùng lúc 3 ảnh.
2. Kiểm tra UI hiển thị 3 form duyệt.
3. Lưu từng món.
4. Kiểm tra mỗi món có ảnh riêng và metadata riêng.

### 12.3. Test giới hạn batch

1. Chọn nhiều hơn 3 ảnh.
2. Kỳ vọng frontend chỉ lấy tối đa 3 ảnh và báo giới hạn.

### 12.4. Test fallback AI

1. Tạm bỏ Groq key khỏi `.env` local hoặc dùng ảnh không phù hợp.
2. Upload ảnh.
3. Kỳ vọng UI vẫn hiện form metadata với giá trị mặc định.
4. Nhập thủ công và lưu.

### 12.5. Test AVIF

1. Upload một file AVIF.
2. Kiểm tra backend không crash.
3. Nếu AI không đọc được, fallback vẫn cho lưu thủ công.
4. Nếu AI đọc được sau chuyển đổi, metadata được điền như ảnh thường.

## 13. Vai trò của metadata trong các module khác

Metadata từ upload là nền tảng của gần như toàn bộ hệ thống:

- **Tủ đồ**: filter theo loại, style, dịp, màu, yêu thích.
- **Outfit**: rule engine và AI dùng category/style/occasion/color/warmth/season để chọn đồ.
- **Packing list**: dùng season, warmth, category để gom đồ theo ngày và thời tiết điểm đến.
- **Dọn tủ**: phát hiện nhóm đồ tương tự, món thiếu metadata, món lệch hồ sơ.
- **Báo cáo tủ đồ**: tính cân bằng áo/quần/giày, màu, trùng lặp, độ sẵn sàng.
- **Wishlist**: phát hiện thiếu giày, áo basic, áo khoác hoặc nhóm màu nên mua.
- **Lịch mặc**: cập nhật `last_worn_date` và thống kê món lâu chưa mặc.

Vì vậy, bước duyệt metadata sau AI rất quan trọng. Nếu metadata sai, các module sau sẽ gợi ý kém chính xác.

## 14. Rủi ro và điểm cần lưu ý

- Một số label cũ trong source/backend còn ở dạng code không dấu. Đây là chủ đích cho dữ liệu ổn định, nhưng UI phải luôn map sang tiếng Việt có dấu.
- Nếu ảnh sản phẩm có nền phức tạp, AI có thể nhận sai loại đồ hoặc chất liệu.
- Nếu ảnh quá nhỏ, mờ hoặc bị crop mất phần quan trọng, confidence sẽ thấp.
- Ảnh lưu local trong `backend/uploads`; nếu deploy production nhiều máy chủ, cần chuyển sang object storage.
- Endpoint `/uploads` public ảnh theo URL. Với đồ án local là hợp lý, nhưng production cần cân nhắc quyền riêng tư.
- Metadata `material` là text tự do đã được giới hạn độ dài, nhưng vẫn nên chuẩn hóa thêm nếu cần phân tích sâu.

## 15. Hướng phát triển

- Thêm kiểm tra ảnh không phải quần áo bằng vision prompt riêng.
- Thêm crop sản phẩm tự động.
- Thêm xóa nền nhẹ bằng provider API hoặc worker riêng.
- Thêm import hàng loạt có queue nền nếu cần quy mô lớn.
- Thêm gợi ý chỉnh metadata khi AI confidence thấp.
- Thêm lịch sử chỉnh metadata để biết user thường sửa AI ở field nào.
- Thêm cloud storage khi deploy public.
