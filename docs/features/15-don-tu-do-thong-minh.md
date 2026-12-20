# 15. Dọn tủ đồ thông minh

## 1. Mục tiêu chức năng

Dọn tủ đồ thông minh là chức năng giúp người dùng rà soát lại toàn bộ tủ đồ cá nhân để phát hiện các vấn đề thường gặp: món bị thiếu metadata, món lâu chưa mặc, nhóm đồ quá giống nhau, món có thể lệch hồ sơ cá nhân và các khoảng trống cần bổ sung để phối đồ tốt hơn.

Trong project hiện tại, chức năng này được thiết kế theo hướng nhẹ và thực tế. Hệ thống không dùng vector embedding, CLIP/ResNet hoặc mô hình AI nặng để so ảnh. Thay vào đó, backend kết hợp ba lớp xử lý:

- Rule nội bộ để quét nhanh, ổn định, không phụ thuộc provider AI.
- Groq AI để đọc metadata toàn tủ và viết gợi ý dọn tủ tự nhiên hơn, có fallback về rule khi provider lỗi hoặc bị giới hạn.
- dHash local bằng Sharp để phát hiện ảnh rất giống nhau trong những món có cùng vai trò, chỉ là tín hiệu so sánh chứ không tự quyết định xóa.

Mục tiêu chính của module là giúp người dùng quản lý tủ đồ có kỷ luật hơn, đồng thời làm dữ liệu đầu vào cho các module khác như gợi ý outfit, packing list, wishlist, báo cáo tủ đồ và lịch sử mặc đồ.

## 2. Phạm vi hiện tại

Chức năng hiện hỗ trợ:

- Quét nhanh tủ đồ bằng rule backend.
- Gọi AI Groq để phân tích metadata toàn tủ.
- Tự fallback sang rule nếu AI lỗi hoặc không trả về kết quả hợp lệ.
- Phát hiện món thiếu metadata quan trọng.
- Phát hiện món lâu chưa mặc.
- Phát hiện nhóm đồ trùng vai trò theo nhiều tiêu chí cùng lúc: nhóm đồ, màu, style, độ dài, mùa, fit và mức sử dụng.
- Phát hiện nhóm trùng màu trong cùng một vai trò mặc đồ nhưng vẫn giữ cảnh báo nhẹ nếu các món khác style.
- Phát hiện card `visual_duplicate` khi hai ảnh local cùng nhóm đồ, độ dài và vai trò mùa có dHash rất gần; card hiển thị một món xem lại, một món đối chiếu và phần trăm tương đồng.
- Phát hiện món lệch khỏi style chủ đạo của toàn bộ tủ, ví dụ tủ chủ yếu casual nhưng có một món rất khác style và không có dịp dùng rõ.
- Không đánh đồng các món chỉ trùng màu nhưng khác vai trò. Ví dụ quần xám dài cho thu/đông/mưa lạnh và quần short xám cho nắng nóng/xuân hè không bị coi là duplicate cần xoá.
- Phát hiện một số khoảng trống cơ bản như thiếu áo, thiếu quần hoặc thiếu giày.
- Phát hiện tỷ lệ màu trung tính quá thấp khi tủ đã có đủ số lượng tối thiểu.
- Với AI scan, có thể gợi ý món lệch hồ sơ, ví dụ user nam nhưng có váy trong tủ.
- Hiển thị danh sách gợi ý kèm ảnh item liên quan.
- Item trên giao diện dùng `displayName` sinh từ metadata thay vì hiển thị trực tiếp `originalName`/filename. `originalName` vẫn giữ trong DB để trace/debug, nhưng không dùng làm nhãn chính vì có thể lộ tên file upload hoặc slug sản phẩm quá dài.
- Mỗi card có lý do chi tiết, insight ngắn, hành động đề xuất, nhóm item cần xem lại và nếu cần có thêm nhóm item so sánh.
- Người dùng có thể bấm trực tiếp vào item trong cả nhóm cần xem lại lẫn nhóm so sánh để tick chọn.
- Header hiển thị điểm gọn gàng, tổng món, số vấn đề, màu chủ đạo và style chủ đạo.
- Có bộ lọc theo loại vấn đề như đồ trùng, trùng màu, lệch style, metadata, lâu chưa mặc, thiếu món.
- Cho phép chọn nhiều item và xóa hàng loạt sau khi xác nhận.
- Xóa cả record trong database và file ảnh local thuộc thư mục `/uploads` nếu item dùng ảnh local.

Chức năng hiện chưa hỗ trợ:

- So trùng lặp ngữ nghĩa bằng vector embedding ảnh, CLIP, ResNet hoặc duplicate-image search trên Internet.
- Tự động xóa món đồ mà không có xác nhận của người dùng.
- Gợi ý donate/bán lại theo giá trị thị trường thật.
- Lưu lịch sử từng lần dọn tủ thành timeline riêng.
- Tự động đồng bộ với wishlist sau mỗi gợi ý thiếu món. Wishlist hiện là module riêng.

Các giới hạn này phù hợp với định hướng project: một web monolith nhẹ, đủ nhiều chức năng thực tế, nhưng không biến hệ thống thành kiến trúc AI/CV nặng.

## 3. Các file liên quan

### Backend

- `backend/src/controllers/cleanup.controller.js`
  - Chứa toàn bộ logic chính của module dọn tủ.
  - Tạo kết quả quét nhanh bằng rule.
  - Gọi Groq để quét AI.
  - Chuẩn hóa card AI trả về.
  - Xử lý fallback khi AI lỗi.
  - Xóa nhiều item trong tủ đồ.

- `backend/src/routes/cleanup.routes.js`
  - Khai báo các route:
    - `GET /`
    - `POST /ai-scan`
    - `DELETE /items/bulk`

- `backend/src/models/WardrobeItem.js`
  - Nguồn dữ liệu chính của module.
  - Các trường được dùng nhiều gồm `category`, `style`, `occasion`, `color_family`, `hex_colors`, `image_url`, `isFavorite`, `last_worn_date`, `createdAt`, `fit`, `length`, `warmth_level`, `material`, `detected_tags`.

- `backend/src/models/User.js`
  - Dùng trong AI scan để lấy thông tin user như giới tính và năm sinh.

- `backend/src/models/StyleProfile.js`
  - Dùng trong AI scan để lấy hồ sơ phong cách: style yêu thích, màu yêu thích, ghi chú phong cách.

- `backend/src/services/groqClient.js`
  - Cung cấp hàm `withGroqRotation`.
  - Cho phép gọi Groq theo cơ chế xoay key/fallback key.

- `backend/src/services/imageHash.service.js`
  - Chuẩn hóa ảnh local về grayscale 9×8, tạo dHash 64-bit và tính khoảng cách Hamming.
  - Không gọi provider ngoài, không gửi ảnh ra Internet và không nhận diện người/nhãn hiệu.

- `backend/server.js`
  - Mount route dọn tủ tại `/api/cleanup`.
  - Route này được bảo vệ bằng middleware `requireAuth`.

### Frontend

- `frontend/src/pages/WardrobeCleanup.jsx`
  - Trang giao diện chính của chức năng dọn tủ.
  - Gọi API quét nhanh, quét AI và xóa hàng loạt.
  - Hiển thị card gợi ý, ảnh item, nút chọn item, modal chi tiết và modal xác nhận xóa.

- `frontend/src/App.jsx`
  - Chứa layout sidebar/navigation.
  - Điều hướng đến trang dọn tủ.

## 4. Dữ liệu đầu vào

Module dọn tủ sử dụng dữ liệu từ nhiều nguồn khác nhau.

### 4.1. Dữ liệu từ tủ đồ

Mỗi item trong tủ đồ có thể ảnh hưởng đến kết quả dọn tủ qua các trường:

- `category`: loại đồ, ví dụ áo, quần, áo khoác, giày.
- `style`: phong cách, ví dụ thường ngày, tối giản, đường phố.
- `occasion`: dịp mặc, ví dụ hằng ngày, công sở, hẹn hò.
- `color_family`: nhóm màu, ví dụ trung tính, sáng màu, tối màu.
- `hex_colors`: mã màu chính, dùng để biết item đã có metadata màu hay chưa.
- `image_url`: ảnh hiển thị ở frontend và dùng để xóa file local khi item bị xóa.
- `image_hash`: dHash 64-bit của ảnh local. Ảnh cũ chưa có hash được bù khi quét Dọn tủ nếu file còn tồn tại; ảnh URL ngoài hoặc file thiếu được bỏ qua an toàn.
- `displayName`: tên hiển thị thân thiện do backend sinh từ metadata khi trả response cleanup, ví dụ `Quần jean sáng màu casual dáng dài`.
- `originalName`: tên file/tên gốc khi upload, chỉ nên dùng để trace/debug, không nên hiển thị trực tiếp trong UI dọn tủ.
- `isFavorite`: đánh dấu yêu thích. AI được nhắc không nên đề xuất xóa món yêu thích nếu không có lý do rõ.
- `last_worn_date`: thời điểm mặc gần nhất.
- `createdAt`: dùng làm fallback khi chưa có lịch sử mặc.

### 4.2. Dữ liệu từ hồ sơ người dùng

AI scan có đọc thêm:

- Giới tính của user.
- Năm sinh của user.
- Phong cách yêu thích.
- Màu yêu thích.
- Ghi chú phong cách.

Dữ liệu này giúp AI phát hiện các trường hợp như tủ đồ lệch hồ sơ cá nhân hoặc món không phù hợp với định hướng phong cách của user.

## 5. API backend

Tất cả API của module đều yêu cầu đăng nhập vì được mount sau middleware `requireAuth`.

### 5.1. Lấy kết quả quét nhanh

```http
GET /api/cleanup
Authorization: Bearer <token>
```

Backend sẽ đọc toàn bộ item của user hiện tại và trả về kết quả phân tích bằng rule nội bộ.

Response dạng tổng quát:

```json
{
  "source": "rules",
  "summary": {
    "total": 17,
    "issueCount": 3,
    "favoriteCount": 2,
    "cleanupScore": 78,
    "visualHashCount": 15,
    "visualDuplicateCount": 1,
    "dominantStyle": {
      "label": "Thường ngày",
      "count": 9
    },
    "dominantColor": {
      "label": "Sáng màu",
      "count": 6
    }
  },
  "cards": [
    {
      "type": "duplicate",
      "priority": "medium",
      "title": "Nhóm dễ bị trùng: Quần Trung tính",
      "reason": "Nhóm này giống nhau ở nhiều tiêu chí cùng lúc...",
      "action": "Giữ món còn vừa vặn, dễ phối hoặc được mặc gần đây hơn...",
      "insights": ["3 món cùng vai trò phối đồ"],
      "items": [],
      "comparisonItems": []
    }
  ]
}
```

### 5.2. Quét tủ bằng AI

```http
POST /api/cleanup/ai-scan
Authorization: Bearer <token>
```

Backend sẽ:

- Lấy item của user.
- Lấy hồ sơ user.
- Lấy style profile nếu có.
- Tạo rule baseline bằng `buildCleanup(items, user, styleProfile)` để AI có điểm tựa.
- Gửi metadata rút gọn sang Groq.
- Yêu cầu Groq trả JSON hợp lệ bằng tiếng Việt có dấu.
- Chuẩn hóa card trả về.
- Trộn rule baseline với card AI và loại trùng theo `cardKey`.
- Nếu Groq lỗi, chuyển sang rule fallback.

Response có thêm `source` để frontend biết kết quả đến từ đâu:

```json
{
  "source": "groq",
  "summary": {
    "total": 17,
    "issueCount": 2,
    "favoriteCount": 1,
    "cleanupScore": 86
  },
  "cards": []
}
```

Các giá trị `source` có thể gặp:

- `groq`: Groq trả về kết quả thành công.
- `rule-fallback`: Groq lỗi, hệ thống dùng rule thay thế.
- `groq+rules`: Groq chạy được nhưng không có card đủ hữu ích, hệ thống bổ sung rule.
- `rules`: kết quả từ quét nhanh nội bộ, không gọi Groq.

### 5.3. Xóa nhiều item

```http
DELETE /api/cleanup/items/bulk
Authorization: Bearer <token>
Content-Type: application/json

{
  "ids": ["item_id_1", "item_id_2"]
}
```

Backend giới hạn tối đa 50 item mỗi lần xóa. Hệ thống chỉ xóa item thuộc về `userId` hiện tại, tránh việc user xóa nhầm item của người khác.

Nếu item có `image_url` dạng `/uploads/...`, backend sẽ cố gắng xóa cả file ảnh local tương ứng.

## 6. Rule quét nhanh

Hàm `buildCleanup(items)` trong `cleanup.controller.js` là lõi của chế độ quét nhanh.

### 6.1. Phát hiện thiếu metadata

Một item bị xem là thiếu metadata nếu thiếu một trong các trường quan trọng:

- `category`
- `style`
- `occasion`
- `color_family`
- `hex_colors`

Khi phát hiện, backend tạo card loại `metadata`, ưu tiên `high`, khuyên người dùng bổ sung metadata để filter và gợi ý outfit chính xác hơn.

### 6.2. Phát hiện món lâu chưa mặc

Backend kiểm tra:

- Nếu item có `last_worn_date`, tính số ngày từ lần mặc gần nhất.
- Nếu item chưa có `last_worn_date`, dùng `createdAt` làm mốc tham khảo.

Với quét nhanh, mốc hiện tại là hơn 60 ngày nếu có lịch mặc, hoặc hơn 90 ngày tính từ ngày tạo nếu chưa từng có lịch mặc. Món yêu thích được loại khỏi nhóm này để tránh khuyên xoá quá tay.

### 6.3. Phát hiện nhóm đồ trùng vai trò

Nhóm trùng vai trò không còn được gom thô chỉ theo màu. Backend dùng `duplicateKey(item)` để so nhiều tiêu chí:

```text
category group + color_family + style + length role + season role + fit
```

Ví dụ nhiều quần cùng nhóm màu trung tính, cùng style, cùng độ dài, cùng vai trò mùa và cùng fit sẽ được gom vào một nhóm `duplicate`. Khi đó hệ thống giải thích rõ các món giống nhau ở tiêu chí nào và gợi ý giữ món còn vừa, dễ phối hoặc được mặc gần đây hơn.

Điểm quan trọng: các món chỉ trùng màu nhưng khác vai trò không bị coi là duplicate. Ví dụ hai quần màu xám nhưng một quần dài cho thu/đông/mưa lạnh và một quần short cho trời nắng/xuân hè sẽ được xem là bổ sung vai trò, không nên xoá chỉ vì cùng màu.

Đây là lớp logic nền, vì vậy độ chính xác phụ thuộc vào metadata đã được nhập đúng. Lớp dHash bên dưới chỉ bổ sung tín hiệu ảnh rất giống, không thay thế phân tích vai trò mặc đồ.

### 6.4. Phát hiện ảnh gần trùng bằng dHash local

Với item có `image_hash` hợp lệ, `buildVisualDuplicateCards` so từng cặp ảnh trong phạm vi tủ của user. Hai item chỉ được đem so nếu cùng `categoryKey`, `lengthRole` và `seasonRole`; vì vậy quần dài và quần short cùng màu không đi vào cùng tập ứng viên. Khoảng cách Hamming phải không quá 4/64; nếu khác nhóm màu, ngưỡng còn chặt hơn là 1/64.

Khi đạt ngưỡng, backend tạo card `visual_duplicate`, có `visualEvidence.method = dhash`, `distance` và `similarity`. Card đưa một item vào nhóm xem lại, một item vào nhóm so sánh, gợi ý ưu tiên giữ item yêu thích hoặc có tín hiệu sử dụng tốt hơn. Hệ thống không tự xóa, không coi phần trăm tương đồng là bằng chứng tuyệt đối và không phân tích ảnh remote/mất file.

`image_hash` được tạo ngay khi upload. Với item cũ chưa có hash, `hydrateImageHashes` tạo bù khi user quét Dọn tủ và ghi lại MongoDB. Nếu Sharp không đọc được ảnh, module bỏ qua tín hiệu ảnh nhưng rule metadata vẫn chạy bình thường.

### 6.5. Phát hiện trùng màu có kiểm soát

Nếu nhiều món trong cùng nhóm đồ có cùng màu và cùng vai trò mùa/độ dài nhưng khác style, backend tạo card `color_overlap` với mức ưu tiên thấp hoặc vừa. Card này không khuyên xoá ngay, mà yêu cầu người dùng so sánh xem mỗi món có thật sự khác chất liệu, fit hoặc dịp mặc hay không.

Mục tiêu là tránh tủ bị một màu quá nhiều nhưng vẫn không làm mất các món có công dụng khác nhau.

### 6.6. Phát hiện lệch style chủ đạo

Backend tính style chủ đạo của toàn bộ tủ bằng `styleKey(item)`. Nếu một style chiếm ít nhất khoảng một nửa tủ và có vài món khác style bị lẻ loi, không được đánh dấu yêu thích, hệ thống tạo card `style_conflict`.

Ví dụ tủ chủ yếu là casual/minimalist nhưng có một món quá formal hoặc quá streetwear mà không có món đi kèm, card sẽ nhắc người dùng xem món đó có dịp dùng thật không. Đây không phải rule ép xoá đồ khác biệt; nếu món đó phục vụ một dịp riêng rõ ràng thì vẫn nên giữ.

### 6.7. Phát hiện khoảng trống trong tủ

Backend kiểm tra các khoảng trống cơ bản:

- Thiếu nhóm áo.
- Thiếu nhóm quần hoặc váy.
- Thiếu giày.
- Tỷ lệ màu trung tính thấp khi tủ đã có đủ số lượng item.

Các card này thường là `gap`, tức không cần xóa item nào. Frontend hiển thị chúng như gợi ý bổ sung thay vì nhóm item cần xoá.

### 6.8. Điểm gọn gàng

Điểm gọn gàng được tính từ số lượng vấn đề phát hiện được. Số vấn đề càng nhiều thì điểm càng giảm. Đây không phải điểm AI tuyệt đối, mà là điểm đánh giá nhanh để người dùng có cảm giác tủ đồ đang ổn hay cần dọn.

## 7. Luồng quét AI bằng Groq

AI scan nằm trong hàm `buildAiCleanup(items, user, styleProfile, ruleBaseline)`.

### 7.1. Dữ liệu gửi cho AI

Backend không gửi ảnh gốc sang Groq. Backend chỉ gửi metadata rút gọn của tối đa 80 item đầu tiên:

- `id`
- `name`
- `category`
- `style`
- `occasion`
- `color_family`
- `material`
- `pattern`
- `season`
- `fit`
- `length`
- `warmth_level`
- `isFavorite`
- `last_worn_days`
- `created_days`
- `detected_tags`

Backend cũng gửi thêm `rule_baseline`, gồm các card rule đã phát hiện trước bằng hệ thống nội bộ. AI dùng baseline này để diễn giải hoặc bổ sung góc nhìn, không tự thay toàn bộ logic dọn tủ.

Cách này giúp request nhẹ hơn, rẻ hơn và phù hợp với mục tiêu không biến module thành hệ thống computer vision nặng.

### 7.2. Prompt cho AI

Prompt yêu cầu AI đóng vai stylist Việt Nam và chỉ trả JSON. AI được nhắc:

- Luôn viết tiếng Việt có dấu.
- Tập trung vào dọn tủ từ metadata.
- Nếu user nam có váy/chân váy thì tạo card `gender_mismatch`.
- Nếu nhiều món cùng category, màu, style, độ dài, mùa và fit thì tạo card `duplicate`.
- Nếu nhiều món cùng màu nhưng khác style, tạo `color_overlap` thay vì khuyên xoá mạnh.
- Không kết luận trùng chỉ vì cùng màu. Quần dài và quần short cùng màu nhưng khác mùa/vai trò phải được xem là bổ sung vai trò.
- Nếu tủ có style chủ đạo quá rõ và một vài món lệch style khó phối, tạo `style_conflict`.
- Nếu metadata mâu thuẫn với phong cách hoặc hồ sơ thì tạo card `style_conflict`.
- Không khuyên xóa món yêu thích nếu không có lý do rõ ràng.
- Có thể trả `comparisonItemIds` để frontend hiển thị nhóm đem ra so sánh.

### 7.3. Chuẩn hóa kết quả AI

AI có thể trả về JSON chưa hoàn toàn khớp format. Vì vậy backend dùng `normalizeAiCard` để chuẩn hóa:

- Loại card.
- Mức ưu tiên.
- Tiêu đề.
- Lý do.
- Hành động gợi ý.
- Danh sách item liên quan.
- `insights` nếu có.
- `comparisonItems` nếu AI trả `comparisonItemIds`.

Sau khi chuẩn hóa, backend chỉ giữ lại:

- Card `gap`, hoặc
- Card có danh sách item liên quan hợp lệ.

Khi AI chạy thành công, backend trộn rule baseline với card AI đã chuẩn hóa. Điều này giúp kết quả vẫn có lời giải thích linh hoạt của AI nhưng không bỏ sót các rule quan trọng. Kết quả cuối cùng được giới hạn tối đa 10 card để giao diện không quá rối.

## 8. Luồng xóa hàng loạt

Frontend cho người dùng tick chọn item trong các card dọn tủ. Khi có ít nhất một item được chọn, thanh hành động xóa xuất hiện. Người dùng phải xác nhận trong dialog trước khi backend xóa.

Backend xử lý theo các bước:

1. Nhận danh sách `ids`.
2. Kiểm tra `ids` có phải mảng không.
3. Giới hạn tối đa 50 id.
4. Tìm item theo `_id` và `userId`.
5. Xóa record trong MongoDB.
6. Nếu ảnh là file local dưới `/uploads`, xóa file tương ứng trong thư mục upload.
7. Trả về `deletedCount`.

Việc lọc theo `userId` là bắt buộc để bảo vệ dữ liệu giữa các user.

## 9. Thiết kế giao diện

Trang `WardrobeCleanup.jsx` được tổ chức thành các vùng chính:

- Header giới thiệu chức năng `Tối ưu hoá tủ đồ`.
- Cụm nút thao tác:
  - `AI phân tích`
  - `Quét nhanh`
  - `Sửa tủ đồ`
- Dải thống kê gồm điểm gọn gàng, tổng món, số vấn đề, màu chính và style chính.
- Bộ lọc theo loại card: tất cả, đồ trùng, trùng màu, lệch style, metadata, lâu chưa mặc, thiếu món.
- Danh sách card dọn tủ có lý do chi tiết, insight ngắn và hành động đề xuất.
- Nhóm `Món nên xem lại`, nơi người dùng bấm trực tiếp vào item để tick chọn. Mỗi item hiển thị tên thân thiện từ `displayName`, metadata ngắn và lý do riêng; không dùng filename làm tiêu đề.
- Nhóm `So sánh với nền tủ` nếu card có `comparisonItems`; các item so sánh cũng có thể bấm để tick nếu người dùng muốn xử lý.
- Modal chi tiết gợi ý.
- Thanh xóa cố định khi có item được chọn.
- Modal xác nhận xóa hàng loạt.

Giao diện ưu tiên việc xem ảnh, metadata và lý do ra quyết định ngay trên card. Modal chi tiết vẫn giữ để đọc lại lý do dài mà không làm mất vị trí đang xem. Các card `gap` không có item cần xoá vẫn xuất hiện như lời nhắc bổ sung tủ đồ.

## 10. Bảo mật và toàn vẹn dữ liệu

Module có một số điểm bảo vệ quan trọng:

- Mọi route đều yêu cầu đăng nhập.
- Backend luôn lọc item theo `userId`.
- Xóa hàng loạt giới hạn tối đa 50 item mỗi lần.
- Không dùng đường dẫn file tùy ý từ client để xóa file.
- Chỉ cố xóa file nếu `image_url` bắt đầu bằng `/uploads/`.
- AI chỉ nhận metadata rút gọn, không nhận toàn bộ thông tin nhạy cảm của user.
- Khi AI lỗi, hệ thống không làm sập chức năng mà dùng rule fallback.

## 11. Biểu đồ tuần tự

### 11.1. Quét nhanh tủ đồ

```plantuml
@startuml
actor User
participant "WardrobeCleanup.jsx" as FE
participant "GET /api/cleanup" as API
participant "cleanup.controller.js" as Controller
database "WardrobeItem" as Wardrobe

User -> FE: Mở trang Dọn tủ
FE -> API: GET /api/cleanup\nBearer token
API -> Controller: getCleanup(req, res)
Controller -> Wardrobe: find({ userId })
Wardrobe --> Controller: Danh sách item
Controller -> Controller: hydrateImageHashes() nếu ảnh local chưa có hash
Controller -> Controller: dHash + so vai trò ảnh
Controller -> Controller: buildCleanup(items)
Controller --> API: summary + cards
API --> FE: JSON kết quả quét nhanh
FE --> User: Hiển thị gợi ý dọn tủ
@enduml
```

### 11.2. Quét AI bằng Groq

```plantuml
@startuml
actor User
participant "WardrobeCleanup.jsx" as FE
participant "POST /api/cleanup/ai-scan" as API
participant "cleanup.controller.js" as Controller
database "WardrobeItem" as Wardrobe
database "User" as UserModel
database "StyleProfile" as StyleProfile
participant "Groq Rotation" as Groq

User -> FE: Bấm AI phân tích
FE -> API: POST /api/cleanup/ai-scan
API -> Controller: scanWithAi(req, res)
Controller -> Wardrobe: Lấy item của user
Controller -> UserModel: Lấy hồ sơ user
Controller -> StyleProfile: Lấy hồ sơ phong cách
Controller -> Groq: Gửi metadata rút gọn
alt Groq trả JSON hợp lệ
  Groq --> Controller: cards
  Controller -> Controller: normalizeAiCard()
else Groq lỗi hoặc bị giới hạn
  Groq --> Controller: Error
  Controller -> Controller: buildRuleAiCards()
end
Controller --> API: source + summary + cards
API --> FE: JSON kết quả
FE --> User: Hiển thị kết quả dọn tủ
@enduml
```

### 11.3. Xóa nhiều item

```plantuml
@startuml
actor User
participant "WardrobeCleanup.jsx" as FE
participant "DELETE /api/cleanup/items/bulk" as API
participant "cleanup.controller.js" as Controller
database "WardrobeItem" as Wardrobe
collections "uploads/" as Uploads

User -> FE: Tick nhiều item
User -> FE: Bấm xóa và xác nhận
FE -> API: DELETE /api/cleanup/items/bulk\n{ ids }
API -> Controller: deleteItemsBulk(req, res)
Controller -> Wardrobe: find({ _id in ids, userId })
Wardrobe --> Controller: Item hợp lệ
Controller -> Wardrobe: deleteMany({ _id in validIds, userId })
Controller -> Uploads: Xóa file local nếu có
Controller --> API: deletedCount
API --> FE: Kết quả xóa
FE -> API: POST /api/cleanup/ai-scan
FE --> User: Cập nhật lại danh sách gợi ý
@enduml
```

## 12. Checklist kiểm thử

Các tình huống nên test:

- User chưa đăng nhập không vào được API dọn tủ.
- Tủ đồ trống trả về summary hợp lý, không crash UI.
- Item thiếu metadata tạo card bổ sung metadata.
- Nhiều item cùng `category group + color_family + style + length role + season role + fit` tạo nhóm `duplicate`.
- Hai quần cùng màu nhưng một dài một ngắn không bị gom thành duplicate chỉ vì trùng màu.
- Upload cùng một ảnh hai lần với metadata cùng vai trò: quét nhanh tạo `visual_duplicate`, `similarity` 100% và hai item hiện ở hai vùng so sánh.
- Hai item khác độ dài hoặc khác vai trò mùa dù ảnh/hash giống không tạo `visual_duplicate`.
- Item cũ thiếu `image_hash` nhưng có file local: lần quét đầu tạo bù hash; ảnh URL ngoài hoặc file đã mất không làm API lỗi.
- Nhiều món cùng màu và cùng vai trò nhưng khác style tạo card `color_overlap` mức nhẹ/vừa.
- Tủ có style chủ đạo rõ và 1-2 món lệch style không yêu thích tạo card `style_conflict`.
- Item có `last_worn_date` quá lâu tạo gợi ý món lâu chưa mặc.
- User nam có item váy/chân váy: AI scan hoặc fallback nên tạo gợi ý lệch hồ sơ.
- Bấm `AI phân tích` khi Groq lỗi vẫn có kết quả rule fallback.
- Kiểm tra dải summary hiển thị màu chính và style chính.
- Bấm bộ lọc loại card, kiểm tra danh sách card đổi đúng.
- Bấm item trong `Món nên xem lại`, kiểm tra item được tick và thanh xoá xuất hiện.
- Nếu card có `So sánh với nền tủ`, bấm item so sánh và kiểm tra cũng tick chọn được.
- Chọn nhiều item và hủy modal xác nhận không xóa gì.
- Chọn nhiều item và xác nhận xóa: item biến mất khỏi tủ và khỏi card.
- User không thể xóa item thuộc user khác bằng cách gửi id thủ công.

## 13. Hướng phát triển sau

Các nâng cấp hợp lý cho module này:

- Lưu lịch sử mỗi lần dọn tủ để user xem quá trình cải thiện.
- Cho phép chuyển card thiếu món sang wishlist chỉ bằng một nút.
- Tính điểm dọn tủ dựa thêm vào lịch sử mặc đồ.
- Phân biệt “nên xóa”, “nên cất theo mùa”, “nên sửa metadata” rõ hơn.
- Dùng ảnh thumbnail đại diện tốt hơn cho nhóm trùng.
- Thêm nhãn lý do ngắn ngay trên từng item trong nhóm.
- Nếu sau này có hạ tầng mạnh hơn, có thể bổ sung embedding đa modal để tìm các món cùng thiết kế nhưng ảnh chụp khác góc; vẫn cần giữ bước user xác nhận trước khi xóa.
