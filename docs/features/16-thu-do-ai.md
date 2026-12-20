# 16. Thử đồ AI

## 1. Mục tiêu chức năng

Thử đồ AI là chức năng cho phép người dùng upload ảnh người và chọn đồ trong tủ để tạo ảnh minh họa thử trang phục. Đây là module mang tính trình diễn cao trong AI Stylist vì nó giúp người dùng hình dung outfit trực quan hơn thay vì chỉ xem ảnh sản phẩm riêng lẻ.

Trong project hiện tại, chức năng này được thiết kế theo hướng adapter provider. Backend không phụ thuộc cứng vào một dịch vụ duy nhất. Hệ thống có thể thử lần lượt nhiều provider như Mirrago, LightX, Gemini Image, Replicate, Fal, Hugging Face hoặc mock fallback. Nếu provider thật lỗi, hết quota hoặc bị giới hạn GPU, ứng dụng vẫn giữ được luồng demo bằng fallback.

Điểm quan trọng của module là hỗ trợ chuỗi thử đồ tối đa hai lượt:

- Một món phần trên: áo, áo khoác hoặc váy.
- Một món phần dưới: quần.

Backend luôn sắp xếp đúng thứ tự phần trên trước, phần dưới sau, bất kể người dùng click chọn áo trước hay quần trước.

## 2. Phạm vi hiện tại

Chức năng hiện hỗ trợ:

- Upload ảnh người từ frontend.
- Hỗ trợ định dạng ảnh JPG, PNG, WEBP và AVIF.
- Giới hạn file ảnh người tối đa 8MB ở backend.
- Chọn tối đa một món phần trên và một món phần dưới.
- Tự nhận biết loại item theo `category`.
- Tự sắp xếp item thử đồ theo thứ tự đúng: phần trên trước, phần dưới sau.
- Gọi provider AI theo chuỗi.
- Nếu thử hai món, output của lượt đầu được dùng làm input cho lượt thứ hai.
- Lưu session thử đồ vào database.
- Hiển thị lịch sử/kết quả gần nhất.
- Fallback sang mock khi provider thật không tạo được ảnh.
- Không để API key provider lộ ra frontend.

Chức năng hiện chưa hỗ trợ:

- Thử nhiều hơn hai món trong một outfit.
- Thử giày, mũ, kính hoặc phụ kiện.
- Bảo đảm mọi provider free luôn ổn định.
- Xử lý mask thủ công ở frontend.
- Cho user chọn vùng try-on chi tiết trên ảnh.
- Ghép 2D thủ công bằng face crop. Hướng này đã được thử nghiệm nhưng không phù hợp chất lượng hiện tại nên không phải luồng chính.
- Streaming tiến trình từng bước. Hiện request trả kết quả khi backend xử lý xong hoặc fallback.

## 3. Các file liên quan

### Backend

- `backend/src/controllers/tryon.controller.js`
  - Nhận upload ảnh người bằng `multer`.
  - Kiểm tra định dạng và kích thước ảnh.
  - Nhận danh sách `itemIds`.
  - Lấy item trong tủ đồ của user.
  - Validate số lượng và category item.
  - Sắp xếp thứ tự thử đồ.
  - Tạo `TryOnSession`.
  - Gọi `generateTryOnChain`.
  - Lưu kết quả hoặc fallback.

- `backend/src/routes/tryon.routes.js`
  - Khai báo route:
    - `GET /`
    - `POST /`

- `backend/src/services/tryOnProvider.js`
  - Chứa adapter gọi các provider thử đồ.
  - Xử lý chuyển ảnh sang JPEG bằng `sharp`.
  - Xử lý ảnh local và ảnh remote.
  - Gọi từng provider theo thứ tự cấu hình.
  - Chạy chain nhiều garment.
  - Trả mock fallback khi provider thật không khả dụng.

- `backend/src/models/TryOnSession.js`
  - Lưu lịch sử thử đồ.
  - Lưu ảnh người, ảnh kết quả, provider, trạng thái, item đã chọn, prompt và note.

- `backend/src/models/WardrobeItem.js`
  - Cung cấp item được chọn để thử đồ.
  - Dùng các trường `category`, `style`, `color_family`, `image_url`.

- `backend/src/models/BodyProfile.js`
  - Nếu có, backend đưa chiều cao, cân nặng và fit yêu thích vào prompt thử đồ.

- `backend/server.js`
  - Mount route thử đồ tại `/api/try-on`.
  - Route được bảo vệ bằng `requireAuth`.

### Frontend

- `frontend/src/pages/VirtualTryOn.jsx`
  - Trang giao diện chính của chức năng thử đồ.
  - Cho user chọn ảnh người.
  - Hiển thị preview ảnh người.
  - Lấy danh sách tủ đồ.
  - Cho chọn một món phần trên và một món phần dưới.
  - Gửi multipart form lên backend.
  - Hiển thị kết quả thử đồ ở panel bên phải.

- `frontend/src/App.jsx`
  - Chứa điều hướng sidebar đến trang `Thử đồ`.

## 4. Model dữ liệu

### 4.1. TryOnSession

Model `TryOnSession` lưu mỗi lần thử đồ. Các trường chính:

- `userId`: user sở hữu phiên thử đồ.
- `personImageUrl`: ảnh người dùng upload.
- `resultImageUrl`: ảnh kết quả sau khi thử đồ hoặc ảnh fallback.
- `provider`: provider đã tạo ảnh, ví dụ `mirrago`, `lightx`, `gemini`, `huggingface`, `chain:...`, `mock`.
- `status`: trạng thái phiên, gồm `pending`, `completed`, `failed`.
- `itemIds`: danh sách item đã thử, ref đến `WardrobeItem`.
- `prompt`: prompt gửi cho provider.
- `note`: ghi chú kết quả, thường dùng để báo đã chạy chain hoặc fallback.
- `error`: lỗi kỹ thuật nếu provider thất bại.
- `createdAt`, `updatedAt`: thời điểm tạo và cập nhật session.

### 4.2. WardrobeItem

Trong module thử đồ, `WardrobeItem` được dùng chủ yếu cho:

- Ảnh item: `image_url`.
- Loại item: `category`.
- Màu/phong cách để tạo prompt: `color_family`, `style`.
- Kiểm tra item có thuộc user hiện tại không.

## 5. API backend

### 5.1. Lấy lịch sử thử đồ

```http
GET /api/try-on
Authorization: Bearer <token>
```

Backend trả về tối đa 24 session gần nhất của user hiện tại, có populate danh sách item đã thử.

Response dạng tổng quát:

```json
{
  "sessions": [
    {
      "_id": "session_id",
      "personImageUrl": "/uploads/tryon-...",
      "resultImageUrl": "/uploads/tryon-result...",
      "provider": "chain:lightx -> huggingface:yisol/IDM-VTON",
      "status": "completed",
      "itemIds": [],
      "note": "Đã thử outfit theo chuỗi 2 lượt: món trên trước, quần sau."
    }
  ]
}
```

### 5.2. Tạo phiên thử đồ

```http
POST /api/try-on
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

Form data:

- `personImage`: file ảnh người.
- `itemIds`: chuỗi id item, phân tách bằng dấu phẩy.

Ví dụ:

```text
personImage = file
itemIds = 64...,65...
```

Backend sẽ trả về `session`. Nếu provider thật lỗi nhưng fallback được bật, response vẫn là `201` kèm `warning`.

## 6. Kiểm tra dữ liệu đầu vào

### 6.1. Ảnh người

Backend dùng `multer` với các ràng buộc:

- Lưu file vào `backend/uploads`.
- Tên file bắt đầu bằng `tryon-`.
- Giới hạn dung lượng 8MB.
- Chỉ nhận mimetype:
  - `image/jpeg`
  - `image/png`
  - `image/webp`
  - `image/avif`

Nếu ảnh không hợp lệ, backend trả lỗi:

```text
Chỉ hỗ trợ ảnh JPG, PNG, WEBP hoặc AVIF.
```

### 6.2. Item thử đồ

Backend chỉ cho thử các category được hỗ trợ:

- Nhóm phần trên:
  - `tops`
  - `ao`
  - `outerwear`
  - `khoac`
  - `ao khoac`
  - `dresses`
  - `vay`

- Nhóm phần dưới:
  - `bottoms`
  - `quan`

Nếu user chọn nhiều hơn hai item, nhiều hơn một phần trên hoặc nhiều hơn một quần, backend sẽ trả lỗi. Đây là ràng buộc quan trọng để tránh provider bị rối và tăng tỷ lệ tạo ảnh ổn định.

## 7. Logic sắp xếp áo/quần

Một lỗi dễ gặp trong try-on là người dùng chọn quần trước rồi chọn áo sau, nhưng provider lại nhận nhầm quần như món phần trên. Project đã xử lý bằng hàm `orderGarments(items)`.

Logic hiện tại:

1. Tìm item thuộc nhóm phần trên.
2. Tìm item thuộc nhóm phần dưới.
3. Trả về mảng `[upper, bottom]`.
4. Loại bỏ phần nào không có.

Nhờ đó:

- Nếu user chọn áo trước rồi quần sau, backend vẫn chạy áo trước, quần sau.
- Nếu user chọn quần trước rồi áo sau, backend vẫn chạy áo trước, quần sau.
- Frontend cũng có logic chọn theo nhóm để không cho chọn hai áo hoặc hai quần cùng lúc.

## 8. Kiến trúc provider adapter

File `backend/src/services/tryOnProvider.js` đóng vai trò adapter layer. Mỗi provider có cách gọi API khác nhau, nhưng controller chỉ cần gọi một hàm chung:

```js
generateTryOnChain({ personImageUrl, garments, prompt })
```

### 8.1. Các provider được chuẩn bị

Project hiện có code tích hợp hoặc chuẩn bị tích hợp các provider:

- `mirrago`
  - Dùng OAuth client id/client secret.
  - Phù hợp thử đồ chuyên dụng.

- `lightx`
  - Dùng API key LightX.
  - Có API virtual try-on.

- `gemini`
  - Dùng Gemini image model.
  - Có giới hạn quota/free tier tùy tài khoản.

- `replicate`
  - Cần `REPLICATE_API_TOKEN` và `REPLICATE_TRYON_VERSION`.
  - Cho phép cấu hình tên field input qua biến môi trường.

- `fal`
  - Cần `FAL_KEY` và `FAL_TRYON_ENDPOINT`.
  - Cho phép cấu hình endpoint và field input.

- `huggingface`
  - Gọi Space IDM-VTON qua Gradio client.
  - Có thể bị chậm, xếp hàng hoặc lỗi GPU.

- `hf-catvton`
  - Gọi Space CatVTON.
  - Có thể không ổn định tùy Space.

- `mock`
  - Fallback demo.
  - Giữ luồng giao diện không bị gãy khi provider thật lỗi.

### 8.2. Cấu hình provider

Provider chain đọc từ biến môi trường:

```env
TRYON_PROVIDER_CHAIN=lightx,mirrago,gemini,huggingface,mock
```

Nếu không cấu hình, service có mặc định riêng. Hệ thống sẽ thử lần lượt provider trong chain. Provider nào thiếu credential sẽ bị bỏ qua.

Một số biến môi trường liên quan:

```env
MIRRAGO_CLIENT_ID=
MIRRAGO_CLIENT_SECRET=
LIGHTX_API_KEY=
GEMINI_API_KEYS=
GEMINI_API_KEY=
REPLICATE_API_TOKEN=
REPLICATE_TRYON_VERSION=
FAL_KEY=
FAL_TRYON_ENDPOINT=
HF_TOKEN=
HF_TRYON_SPACE=
HF_TRYON_SPACES=
TRYON_FALLBACK_TO_MOCK=true
```

## 9. Xử lý ảnh trong backend

Provider thường yêu cầu ảnh JPEG hoặc URL ảnh có thể truy cập. Service xử lý các trường hợp:

- Ảnh local dạng `/uploads/...`.
- Ảnh remote dạng URL.
- Ảnh PNG/WEBP/AVIF cần chuyển sang JPEG.
- Ảnh có alpha channel cần flatten nền trắng.
- Ảnh cần chuyển thành data URL hoặc inline data tùy provider.

Thư viện `sharp` được dùng để:

- Auto rotate ảnh theo EXIF.
- Flatten nền.
- Convert sang JPEG.
- Điều chỉnh chất lượng ảnh.
- Tạo file tạm trong `uploads/tryon-temp`.

Cách này giúp tăng tương thích giữa nhiều provider mà không bắt frontend xử lý ảnh phức tạp.

## 10. Luồng tạo ảnh thử đồ

Khi user bấm `Tạo ảnh thử đồ`, frontend gửi ảnh người và item đã chọn lên backend.

Backend xử lý:

1. Kiểm tra ảnh người.
2. Parse `itemIds`.
3. Lấy item theo `userId`.
4. Validate category.
5. Sắp xếp item theo phần trên rồi phần dưới.
6. Tạo prompt từ item và body profile nếu có.
7. Tạo `TryOnSession` trạng thái `pending`.
8. Gọi `generateTryOnChain`.
9. Lưu kết quả vào session.
10. Trả session về frontend.

Nếu chain có hai item:

- Lượt 1: ảnh người gốc + áo/áo khoác/váy.
- Lượt 2: ảnh kết quả lượt 1 + quần.

Kết quả cuối cùng là ảnh sau lượt cuối.

## 11. Thiết kế giao diện

Trang `VirtualTryOn.jsx` tổ chức theo bố cục ba vùng:

- Vùng ảnh người:
  - Nút chọn ảnh.
  - Preview ảnh người.
  - Gợi ý ảnh rõ mặt và thân người.

- Vùng chọn đồ:
  - Hiển thị số món đã chọn, ví dụ `2/2 món đã chọn`.
  - Hiển thị set đang thử.
  - Grid item từ tủ đồ.
  - Item không thuộc nhóm hỗ trợ sẽ không được chọn hợp lệ.

- Vùng kết quả:
  - Panel kết quả nằm bên phải để người dùng xem ngay.
  - Hiển thị ảnh kết quả gần nhất.
  - Hiển thị provider hoặc nhãn AI chain.
  - Hiển thị note và category item đã thử.

Thiết kế hiện tại ưu tiên thao tác nhanh trên màn hình laptop: chọn ảnh, chọn áo/quần, bấm tạo, xem kết quả ngay ở cùng màn hình.

## 12. Bảo mật, chi phí và độ ổn định

Module thử đồ có nhiều điểm cần kiểm soát:

- API key provider chỉ nằm ở backend `.env`.
- Frontend không gọi trực tiếp provider bên thứ ba.
- Backend chỉ cho user thử item thuộc tủ đồ của chính họ.
- Ảnh upload được lưu local trong `uploads`.
- Provider miễn phí có thể chậm, lỗi GPU hoặc hết quota.
- Fallback mock giúp demo không bị hỏng hoàn toàn.
- Mỗi outfit chỉ thử tối đa hai lượt để kiểm soát chi phí và thời gian chờ.

Trong bối cảnh đồ án, đây là hướng cân bằng: có tích hợp AI thật, nhưng hệ thống vẫn có cơ chế chống phụ thuộc provider.

## 13. Biểu đồ tuần tự

### 13.1. Tạo phiên thử đồ

```plantuml
@startuml
actor User
participant "VirtualTryOn.jsx" as FE
participant "POST /api/try-on" as API
participant "tryon.controller.js" as Controller
database "WardrobeItem" as Wardrobe
database "BodyProfile" as Body
database "TryOnSession" as Session
participant "tryOnProvider.js" as Provider
participant "Provider AI" as ExternalAI

User -> FE: Chọn ảnh người
User -> FE: Chọn áo/quần
User -> FE: Bấm Tạo ảnh thử đồ
FE -> API: multipart personImage + itemIds
API -> Controller: createTryOn(req, res)
Controller -> Wardrobe: find item theo userId
Wardrobe --> Controller: Item hợp lệ
Controller -> Controller: validateGarments()
Controller -> Controller: orderGarments()
Controller -> Body: findOne({ userId })
Body --> Controller: Body profile hoặc null
Controller -> Session: create pending session
Controller -> Provider: generateTryOnChain()
loop Mỗi garment theo thứ tự phần trên -> phần dưới
  Provider -> ExternalAI: Gọi provider thử đồ
  alt Provider thành công
    ExternalAI --> Provider: resultImageUrl
  else Provider lỗi
    ExternalAI --> Provider: error
    Provider -> Provider: thử provider tiếp theo hoặc mock
  end
end
Provider --> Controller: provider + resultImageUrl + note
Controller -> Session: cập nhật completed/failed
Controller --> API: session
API --> FE: JSON session
FE --> User: Hiển thị ảnh kết quả
@enduml
```

### 13.2. Lấy lịch sử thử đồ

```plantuml
@startuml
actor User
participant "VirtualTryOn.jsx" as FE
participant "GET /api/try-on" as API
participant "tryon.controller.js" as Controller
database "TryOnSession" as Session

User -> FE: Mở trang Thử đồ
FE -> API: GET /api/try-on
API -> Controller: listTryOns(req, res)
Controller -> Session: find({ userId }).populate(itemIds).limit(24)
Session --> Controller: Danh sách session
Controller --> API: sessions
API --> FE: JSON
FE --> User: Hiển thị kết quả gần nhất
@enduml
```

## 14. Checklist kiểm thử

Các tình huống nên kiểm thử:

- User chưa đăng nhập không gọi được API thử đồ.
- Upload ảnh JPG hợp lệ.
- Upload ảnh PNG/WEBP/AVIF hợp lệ.
- Upload file không phải ảnh bị từ chối.
- Upload ảnh lớn hơn 8MB bị từ chối.
- Chọn một áo và tạo ảnh thử đồ.
- Chọn một quần và tạo ảnh thử đồ.
- Chọn áo trước rồi quần sau: backend vẫn chạy áo trước, quần sau.
- Chọn quần trước rồi áo sau: backend vẫn chạy áo trước, quần sau.
- Chọn hai áo: frontend hoặc backend phải ngăn lại.
- Chọn hai quần: frontend hoặc backend phải ngăn lại.
- Provider thật lỗi: session vẫn có fallback nếu `TRYON_FALLBACK_TO_MOCK` không bị tắt.
- Lịch sử thử đồ hiển thị session mới nhất ở đầu danh sách.
- User không thể dùng `itemId` thuộc user khác để tạo try-on.

## 15. Hướng phát triển sau

Các nâng cấp hợp lý:

- Thêm trạng thái progress/polling để user thấy từng bước đang chạy.
- Tách lịch sử thử đồ thành trang riêng nếu số session nhiều.
- Cho phép tải ảnh kết quả về máy.
- Cho phép lưu ảnh try-on vào lookbook.
- Cho phép chọn provider ưu tiên trong admin hoặc `.env`.
- Dọn file tạm trong `uploads/tryon-temp` theo lịch.
- Gắn giới hạn số lượt try-on theo ngày để tránh tốn credit.
- Thêm kiểm tra ảnh người có đủ thân trên/toàn thân trước khi gọi provider.
- Khi có ngân sách hoặc hạ tầng tốt hơn, có thể dùng provider try-on chuyên dụng ổn định hơn thay vì phụ thuộc free tier.
