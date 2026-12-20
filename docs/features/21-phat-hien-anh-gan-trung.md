# 21. Phát hiện ảnh trang phục gần trùng bằng dHash

## 1. Mục tiêu chức năng

Phát hiện ảnh gần trùng là lớp bổ sung cho trang Dọn tủ thông minh. Chức năng giúp người dùng nhận ra các trường hợp có khả năng upload cùng một món nhiều lần, lưu các ảnh sản phẩm gần như giống nhau hoặc có hai item cần đặt cạnh nhau để kiểm tra trước khi quyết định giữ/xóa.

Khác với rule trùng metadata, lớp này nhìn vào cấu trúc thị giác của ảnh local. Điều này hữu ích khi hai record có metadata khác nhau hoặc metadata thiếu, nhưng ảnh thực chất rất giống nhau.

Chức năng không tự động xóa item và không kết luận hai ảnh giống nhau nghĩa là hai sản phẩm giống hệt nhau. Kết quả luôn là cảnh báo hỗ trợ con người đối chiếu.

## 2. Vấn đề cần giải quyết

Chỉ dựa vào màu hoặc tên file là không đủ để phát hiện trùng lặp:

- Hai lần upload cùng ảnh có thể có tên file khác nhau.
- Hai item thật khác nhau có thể cùng màu, cùng category và cùng style.
- Metadata có thể được AI hoặc người dùng nhập không hoàn toàn giống nhau.
- Ảnh sản phẩm có nền trắng dễ tạo cảm giác giống nhau dù sản phẩm khác form.

Ví dụ quan trọng là quần dài xám và quần short xám. Chúng có thể cùng màu, nhưng khác độ dài, khác mùa/điều kiện sử dụng và bổ sung cho nhau trong tủ đồ. Vì vậy, hệ thống không được gom chúng thành cặp trùng chỉ vì ảnh hoặc màu gần nhau.

Giải pháp hiện tại kết hợp dấu vân tay ảnh dHash với các điều kiện vai trò mặc đồ. Điều này giảm cảnh báo sai mà vẫn giữ kiến trúc nhẹ.

## 3. Phạm vi hiện tại

### 3.1. Đã hỗ trợ

- Tạo dHash 64-bit cho ảnh local khi một `WardrobeItem` mới được lưu.
- Bổ sung hash cho item cũ khi người dùng mở quét Dọn tủ, nếu file ảnh local vẫn tồn tại.
- So sánh hash giữa các item trong cùng tủ của một user.
- Chỉ so ảnh nếu cùng loại đồ, cùng vai trò độ dài và cùng vai trò mùa.
- Tạo card `visual_duplicate` trong kết quả Dọn tủ khi ảnh đạt ngưỡng gần trùng.
- Hiển thị phần trăm tương đồng, Hamming distance, món cần xem lại và món đối chiếu.
- Ưu tiên gợi ý giữ món yêu thích hoặc món có tín hiệu tốt hơn theo logic hiện có.
- Không làm hỏng luồng upload/quét tủ nếu Sharp không đọc được ảnh hoặc file đã mất.

### 3.2. Không hỗ trợ

- Không dùng CLIP, ResNet, embedding vector hay mô hình nhận diện ảnh lớn.
- Không tìm ảnh tương tự trên Internet hoặc URL remote.
- Không nhận diện thương hiệu, người trong ảnh, giá bán hoặc tính nguyên bản sản phẩm.
- Không khẳng định hai món là một chỉ dựa trên phần trăm tương đồng.
- Không xóa tự động, kể cả khi hai hash giống hoàn toàn.

## 4. Các file liên quan

| File | Vai trò |
| --- | --- |
| `backend/src/services/imageHash.service.js` | Chuẩn hóa ảnh, tạo dHash, kiểm tra định dạng hash, tính Hamming distance và phần trăm tương đồng. |
| `backend/src/controllers/upload.controller.js` | Tạo `image_hash` sau khi Multer lưu ảnh mới; lỗi hash chỉ được log, không chặn upload. |
| `backend/src/models/WardrobeItem.js` | Có field `image_hash` dạng string, được index. |
| `backend/src/controllers/cleanup.controller.js` | Bổ sung hash ảnh cũ, so sánh cặp hợp lệ và tạo card `visual_duplicate`. |
| `backend/src/routes/cleanup.routes.js` | Cung cấp API quét Dọn tủ. |
| `frontend/src/pages/WardrobeCleanup.jsx` | Hiển thị nhãn “Ảnh gần trùng”, card, item so sánh và thao tác chọn item. |
| `frontend/src/index.css` | Đảm bảo card Dọn tủ có tương phản đọc tốt trong theme tối theo thời tiết. |

## 5. Dữ liệu `image_hash`

`WardrobeItem` có field:

```js
image_hash: { type: String, index: true }
```

Hash hợp lệ là chuỗi hex 16 ký tự, tương ứng 64 bit. Field có thể trống trong các trường hợp:

- Item tồn tại từ trước khi chức năng được thêm.
- Ảnh lưu ở URL không phải `/uploads/` local.
- File local đã bị mất.
- Sharp không thể đọc/chuẩn hóa file ảnh.

Một field hash thiếu không làm item hỏng. Các rule metadata khác của Dọn tủ vẫn chạy bình thường; chỉ lớp ảnh gần trùng bỏ qua item đó.

## 6. Cách tạo dHash

`imageHash.service.js` dùng Sharp với chuỗi xử lý sau:

1. Đọc ảnh local với giới hạn tối đa 25 triệu pixel.
2. Tự xoay đúng chiều theo metadata EXIF bằng `rotate()`.
3. Làm phẳng ảnh trên nền trắng để giảm khác biệt alpha/transparency.
4. Thu nhỏ ảnh về lưới `9 × 8` pixel.
5. Chuyển ảnh sang grayscale và đọc raw pixel.
6. So sánh từng pixel với pixel bên phải trên mỗi hàng: pixel trái lớn hơn pixel phải tạo bit `1`, ngược lại tạo bit `0`.
7. Ghép 8 so sánh cho mỗi hàng × 8 hàng thành 64 bit, rồi chuyển sang hex 16 ký tự.

Vì hash lưu quan hệ sáng/tối giữa các pixel kề nhau, dHash không phụ thuộc tên file hoặc byte gốc của file. Ảnh được resize/re-encode có thể vẫn cho hash gần nhau nếu cấu trúc thị giác giữ tương đối giống.

### 6.1. Hamming distance và similarity

Hai hash được XOR theo bit. Số bit khác nhau chính là Hamming distance:

```text
distance = số bit khác nhau trong 64 bit
similarity = round((64 - distance) / 64 × 100)
```

Distance càng thấp thì ảnh càng gần nhau theo cấu trúc dHash. Đây là tín hiệu kỹ thuật, không phải xác suất khoa học về việc hai sản phẩm giống hệt nhau.

## 7. Tạo hash khi upload

Khi `upload.controller.js` lưu `WardrobeItem`, controller cố tạo hash từ `file.path` đã được Multer ghi vào local storage. Nếu thành công, hash được lưu cùng record. Nếu thất bại, backend ghi warning và tiếp tục tạo item với `image_hash` rỗng.

Thiết kế “không chặn upload” là chủ đích: khả năng quản lý tủ đồ không được phụ thuộc vào một bước phụ trợ nhận dạng ảnh. Người dùng vẫn có thể chỉnh metadata và lưu món đồ như bình thường.

## 8. Bổ sung hash cho item cũ

`hydrateImageHashes(items)` được gọi trước khi `GET /api/cleanup` và `POST /api/cleanup/ai-scan` tạo kết quả.

Luồng hoạt động:

1. Lọc các item chưa có hash hợp lệ.
2. Chỉ nhận đường dẫn ảnh có `/uploads/`.
3. Lấy filename bằng `path.basename`, ghép với thư mục `backend/uploads`.
4. Nếu file không tồn tại, bỏ qua an toàn.
5. Nếu tạo hash thành công, gán vào object item đang có trong bộ nhớ và thêm một `updateOne`.
6. Ghi các update bằng `WardrobeItem.bulkWrite(..., { ordered: false })`.
7. Trả số ảnh đã có hash và số ảnh bị bỏ qua để summary dùng khi cần.

`Promise.all` giúp xử lý nhiều item thiếu hash trong cùng một lượt quét. Việc dùng `ordered: false` giúp một update lỗi không bắt buộc làm cả batch dừng lại.

## 9. Điều kiện tạo cặp ảnh gần trùng

Trước khi tính khoảng cách hash, `canCompareVisualRole(left, right)` yêu cầu ba điều kiện:

```text
categoryKey(left)  = categoryKey(right)
lengthRole(left)   = lengthRole(right)
seasonRole(left)   = seasonRole(right)
```

Nếu thỏa điều kiện vai trò, backend tính Hamming distance. Một cặp được chấp nhận khi:

| Điều kiện màu | Ngưỡng distance | Lý do |
| --- | --- | --- |
| Cùng `colorKey` | `≤ 4/64` | Cho phép biến động nhẹ do resize, nén hoặc ảnh rất gần nhau. |
| Khác `colorKey` | `≤ 1/64` | Siết chặt để tránh ảnh nền trắng/cùng silhouette bị hiểu sai là trùng. |

Backend sắp xếp cặp theo distance tăng dần và chỉ tạo tối đa 4 card trong một lượt quét. Distance `≤ 1` có priority `high`; từ 2 đến 4 có priority `medium`.

## 10. Card `visual_duplicate`

Một card ảnh gần trùng có cấu trúc chính:

| Field | Ý nghĩa |
| --- | --- |
| `type` | Luôn là `visual_duplicate`. |
| `priority` | `high` hoặc `medium` dựa vào distance. |
| `title` | Nêu loại đồ và nhóm màu để người dùng định hướng. |
| `reason` | Nêu phần trăm giống, vai trò chung và nhắc đây không phải quyết định xóa tự động. |
| `action` | Hướng dẫn mở chi tiết, đối chiếu form thực tế và chỉ tick item thực sự trùng/không còn dùng. |
| `items` | Item được gợi ý xem lại. |
| `comparisonItems` | Item đối chiếu được gợi ý giữ hơn. |
| `visualEvidence` | Gồm `method: "dhash"`, `distance` và `similarity`. |

Logic `sortReviewFirst` và `keepHint` ưu tiên gợi ý giữ item yêu thích khi có. Đây chỉ là hint hiển thị: người dùng vẫn có thể chọn bất cứ item nào nếu sau khi nhìn ảnh và form thực tế họ thấy phù hợp.

## 11. Luồng tuần tự

```plantuml
@startuml
actor User
participant "WardrobeCleanup.jsx" as FE
participant "cleanup.controller.js" as Cleanup
database "WardrobeItem" as Items
folder "backend/uploads" as Uploads
participant "imageHash.service.js" as Hash

User -> FE: Mở Dọn tủ / bấm quét
FE -> Cleanup: GET /api/cleanup
Cleanup -> Items: Lấy item của user
loop Item thiếu image_hash
  Cleanup -> Uploads: Kiểm tra file local
  alt File tồn tại
    Cleanup -> Hash: createImageHash(file)
    Hash --> Cleanup: dHash 64-bit
    Cleanup -> Items: bulkWrite image_hash
  else File URL ngoài/mất/không đọc được
    Cleanup -> Cleanup: Bỏ qua hash, vẫn giữ rule metadata
  end
end
Cleanup -> Cleanup: Lọc cặp cùng category/length/season role
Cleanup -> Hash: hammingDistance(hash trái, hash phải)
alt Distance đạt ngưỡng
  Cleanup -> Cleanup: Tạo card visual_duplicate
end
Cleanup --> FE: summary + cards
FE --> User: Hiển thị cặp so sánh và cảnh báo
@enduml
```

## 12. Hiển thị và tương tác frontend

`WardrobeCleanup.jsx` ánh xạ `visual_duplicate` sang nhãn **Ảnh gần trùng** và icon cùng nhóm cảnh báo trùng lặp. Card hiển thị lý do, insight và hai khu vực: item cần xem lại và item so sánh. Người dùng có thể bấm item để tick chọn, xem chi tiết hoặc chọn nhiều item rồi xóa qua luồng xác nhận có sẵn của Dọn tủ.

Phần lời nhắc cuối trang nêu rõ rằng tín hiệu ảnh chỉ đánh dấu ảnh rất giống, không kết luận phải xóa. CSS dùng `cleanup-page` và `cleanup-surface` để các card duy trì nền sáng cùng chữ tương phản khi website chuyển sang theme tối theo thời tiết.

## 13. Checklist kiểm thử thủ công

- Upload cùng một ảnh local hai lần với cùng metadata vai trò: Dọn tủ tạo card **Ảnh gần trùng** có distance thấp.
- Upload ảnh resize/re-encode nhẹ từ cùng nguồn: kiểm tra hash vẫn có thể đạt ngưỡng gần trùng.
- Dùng quần dài và quần short cùng màu: không có `visual_duplicate` chỉ vì màu giống nhau.
- Dùng item cùng category nhưng khác mùa: không được đưa vào cặp so sánh ảnh.
- Với item cũ chưa có `image_hash` nhưng file còn trong `uploads`: quét Dọn tủ tạo bù hash và lần sau không cần tạo lại.
- Với item có ảnh URL ngoài hoặc file local đã mất: endpoint không trả lỗi 500 chỉ vì không tạo được hash.
- Chọn item từ card rồi xóa: chỉ item thuộc user hiện tại bị xóa sau xác nhận.
- Bật theme tối theo thời tiết: nhãn, lý do và action trong card vẫn đọc rõ.

## 14. Hạn chế và hướng phát triển

dHash có chi phí thấp và phù hợp phát hiện ảnh upload lặp, nhưng không hiểu ngữ nghĩa trang phục như model embedding. Hai ảnh của cùng một sản phẩm chụp ở góc rất khác có thể không đạt ngưỡng; ngược lại, hai sản phẩm khác nhưng có silhouette/nền gần nhau vẫn cần con người kiểm tra.

Trong tương lai, hệ thống có thể bổ sung perceptual hash khác, embedding ảnh chạy theo batch, cơ chế người dùng đánh dấu “không phải trùng” để giảm cảnh báo lặp lại, hoặc lịch sử quyết định dọn tủ. Những mở rộng này chỉ nên được thêm khi vẫn giữ được nguyên tắc không xóa tự động và không khiến luồng demo phụ thuộc một mô hình CV nặng.
