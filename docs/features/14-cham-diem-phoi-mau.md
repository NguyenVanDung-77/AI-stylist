# 14. Chấm điểm phối màu

## 1. Mục tiêu chức năng

Chấm điểm phối màu là chức năng giúp người dùng chọn hai món trong tủ đồ và xem mức độ hài hòa màu sắc giữa chúng. Đây là một công cụ nhỏ nhưng rất thực tế trong bối cảnh AI Stylist, vì người dùng thường không chỉ cần biết món nào đẹp riêng lẻ, mà còn cần biết hai món có phối với nhau ổn hay không.

Trong project hiện tại, chức năng này được thiết kế nhẹ, chạy nhanh và dễ giải thích. Hệ thống không gọi Groq, Gemini hay provider AI tạo sinh. Thay vào đó, backend dùng rule màu sắc dựa trên mã màu hex của item, chuyển sang hệ HSL và tính quan hệ trên vòng màu.

Chức năng này phục vụ ba mục tiêu chính:

- Giúp người dùng quyết định nhanh hai món có nên mặc cùng nhau không.
- Minh họa rõ khả năng dùng metadata màu trong tủ đồ.
- Tạo một module có tính “thông minh” nhưng không làm kiến trúc bị nặng.

## 2. Phạm vi hiện tại

Chức năng chấm điểm phối màu hiện hỗ trợ:

- Lấy danh sách item trong tủ đồ của người dùng.
- Cho người dùng chọn món thứ nhất.
- Cho người dùng chọn món thứ hai.
- Không cho chấm điểm nếu hai món giống nhau.
- Hiển thị ảnh item đã chọn.
- Hiển thị chấm màu đại diện của từng món.
- Gửi hai item ID lên backend để tính điểm.
- Backend kiểm tra cả hai item có thuộc user đang đăng nhập hay không.
- Tính điểm màu từ 0 đến 100.
- Hiển thị kết quả bằng modal ở giữa màn hình.
- Hiển thị vòng điểm dạng gauge.
- Hiển thị nhãn đánh giá và gợi ý phối đồ bằng tiếng Việt có dấu ở frontend.

Chức năng hiện chưa hỗ trợ:

- Chấm điểm nhiều hơn hai món cùng lúc.
- Chấm điểm theo chất liệu, form dáng hoặc dịp mặc.
- Chấm điểm theo ảnh thật bằng computer vision.
- So sánh nhiều cặp màu để xếp hạng.
- Lưu lịch sử các lần chấm điểm.
- Gọi AI để viết nhận xét tự nhiên dài hơn.

Các giới hạn này giúp module giữ đúng vai trò hiện tại: một công cụ kiểm tra nhanh độ hài hòa màu giữa hai món.

## 3. Các file liên quan

### Backend

- `backend/src/controllers/color.controller.js`
  - Nhận hai item ID từ frontend.
  - Kiểm tra dữ liệu đầu vào.
  - Lấy item từ database theo `userId`.
  - Gọi service tính điểm màu.
  - Trả về score, label, colors, explanation, tips và items.

- `backend/src/routes/color.routes.js`
  - Khai báo route API cho chức năng chấm điểm màu.
  - Route chính hiện tại là `POST /harmony`.

- `backend/src/services/colorTheory.js`
  - Chứa thuật toán chuyển mã màu và tính điểm phối màu.
  - Đây là phần lõi của module.

- `backend/src/models/WardrobeItem.js`
  - Nguồn dữ liệu item.
  - Chức năng này dùng `hex_colors`, `category`, `color_family`, `style`, `image_url` và các trường nhận diện item.

- `backend/server.js`
  - Mount route `/api/color`.
  - Route được bảo vệ bởi middleware xác thực.

### Frontend

- `frontend/src/pages/ColorHarmony.jsx`
  - Trang giao diện chính của chức năng chấm điểm phối màu.
  - Lấy danh sách tủ đồ.
  - Hiển thị hai ô chọn item.
  - Dùng modal chọn ảnh thay vì dropdown dài.
  - Gọi API `/api/color/harmony`.
  - Hiển thị kết quả trong modal.

- `frontend/src/App.jsx`
  - Sidebar có mục điều hướng đến trang `Màu`.

- `frontend/src/App.jsx`
  - Khai báo route frontend cho trang chấm điểm màu.

## 4. Dữ liệu đầu vào

Frontend gửi request:

```json
{
  "firstItemId": "64f...",
  "secondItemId": "64a..."
}
```

Điều kiện:

- `firstItemId` và `secondItemId` phải tồn tại.
- Hai ID không được giống nhau.
- Cả hai item phải thuộc tủ đồ của user đang đăng nhập.

Nếu không thỏa điều kiện, backend trả về lỗi thay vì tính điểm.

## 5. API backend

### Endpoint

```http
POST /api/color/harmony
```

### Điều kiện truy cập

Người dùng phải đăng nhập. Backend lấy user hiện tại từ `req.user`.

### Response thành công

Backend trả về dữ liệu dạng:

```json
{
  "score": 95,
  "label": "Dep va an toan",
  "colors": ["#d1d5db", "#111827"],
  "explanation": "Tops Trung tinh voi Bottoms Toi mau dat 95/100 ve do hai hoa mau.",
  "tips": [],
  "items": []
}
```

Lưu ý: backend hiện vẫn có một số chuỗi `label`, `explanation`, `tips` ở dạng không dấu. Tuy nhiên giao diện `ColorHarmony.jsx` không hiển thị trực tiếp các chuỗi này cho người dùng cuối. Frontend tự dựng nhãn, giải thích và gợi ý bằng i18n tiếng Việt có dấu để tránh lỗi hiển thị.

### Response lỗi

Nếu chọn thiếu hoặc chọn cùng một món:

```json
{
  "error": "Hay chon hai mon do khac nhau"
}
```

Nếu không tìm thấy đủ hai món trong tủ đồ của user:

```json
{
  "error": "Khong tim thay du hai mon do trong tu do cua ban"
}
```

Nếu server gặp lỗi:

```json
{
  "error": "Loi server khi cham diem mau"
}
```

## 6. Thuật toán tính điểm màu

Thuật toán nằm trong `backend/src/services/colorTheory.js`.

### Bước 1: Lấy màu chính

Controller lấy màu chính của item bằng:

```js
item.hex_colors?.[0] || '#111827'
```

Điều này có nghĩa là chức năng hiện chỉ dùng màu đầu tiên trong mảng `hex_colors`. Nếu item không có màu, backend dùng màu mặc định `#111827`.

### Bước 2: Chuyển hex sang RGB

Hàm `hexToRgb` nhận mã màu hex dạng `#RGB` hoặc `#RRGGBB`. Nếu mã màu không hợp lệ, hàm trả về màu trắng `[255, 255, 255]`.

### Bước 3: Chuyển RGB sang HSL

Hàm `rgbToHsl` chuyển màu RGB sang hệ HSL để dễ tính:

- Hue: sắc độ trên vòng màu.
- Saturation: độ bão hòa.
- Lightness: độ sáng.

### Bước 4: Tính khoảng cách hue

Backend lấy chênh lệch hue giữa hai màu. Vì vòng màu có 360 độ, thuật toán dùng khoảng cách ngắn nhất:

```js
const hueDiff = Math.abs(hsl1.h - hsl2.h);
const normalizedDiff = Math.min(hueDiff, 360 - hueDiff);
```

### Bước 5: Chấm điểm theo quan hệ màu

Các rule chính:

- Hai màu gần nhau dưới 15 độ: phối đơn sắc, điểm nền khoảng 80.
- Hai màu lệch từ 15 đến 45 độ: phối tương đồng, điểm nền khoảng 90.
- Hai màu lệch từ 150 đến 180 độ: phối bổ túc, điểm nền khoảng 100.
- Các trường hợp khác: điểm nền khoảng 40.

### Bước 6: Ưu tiên màu trung tính

Nếu một trong hai màu là màu trung tính, thuật toán nâng điểm tối thiểu lên 95.

Một màu được xem là trung tính khi:

- Độ bão hòa thấp.
- Hoặc quá tối.
- Hoặc quá sáng.

Rule này phù hợp với thời trang thực tế, vì trắng, đen, xám, be và các màu trung tính thường dễ phối với nhiều màu khác.

## 7. Thiết kế giao diện

Trang `ColorHarmony.jsx` có bố cục tập trung vào thao tác chọn nhanh:

- Header giới thiệu chức năng.
- Hai khối chọn món: món thứ nhất và món thứ hai.
- Nút mũi tên ở giữa để thể hiện thao tác so sánh.
- Nút `Chấm điểm cặp màu`.
- Nút `Làm mới tủ đồ`.

### Cách chọn item

Ban đầu chức năng từng dùng dropdown, nhưng dropdown không phù hợp vì item thời trang cần nhìn ảnh. Phiên bản hiện tại dùng modal chọn ảnh:

- Người dùng bấm vào vùng chọn.
- Modal mở ra danh sách ảnh item.
- Chỉ cần nhìn ảnh và chọn, không hiển thị quá nhiều thông tin.
- Item đã chọn được đưa về khung preview chính.

Thiết kế này giảm rối mắt và phù hợp hơn với bài toán thời trang.

### Cách hiển thị kết quả

Kết quả không còn đặt phía dưới khiến người dùng phải cuộn trang. Sau khi chấm điểm, frontend mở modal ở giữa màn hình với:

- Điểm tổng.
- Vòng màu dạng gauge.
- Hai swatch màu.
- Nhãn đánh giá.
- Giải thích ngắn.
- Gợi ý phối đồ.

Điều này giúp người dùng thấy kết quả ngay sau khi bấm, đúng yêu cầu UX của công cụ nhỏ.

## 8. Luồng xử lý tổng thể

```plantuml
@startuml
actor "Người dùng" as User
participant "ColorHarmony.jsx" as UI
participant "API /api/color/harmony" as API
participant "color.controller.js" as Controller
database "WardrobeItem" as Wardrobe
participant "colorTheory.js" as ColorTheory

User -> UI: Mở trang Màu
UI -> Wardrobe: Gọi API lấy tủ đồ qua module wardrobe
Wardrobe --> UI: Danh sách item
User -> UI: Chọn món thứ nhất bằng modal ảnh
User -> UI: Chọn món thứ hai bằng modal ảnh
User -> UI: Bấm "Chấm điểm cặp màu"
UI -> API: POST firstItemId, secondItemId
API -> Controller: Chuyển request đã xác thực
Controller -> Controller: Kiểm tra hai ID khác nhau
Controller -> Wardrobe: Tìm hai item theo _id và userId
Wardrobe --> Controller: Hai item hợp lệ
Controller -> ColorTheory: calculateColorHarmonyScore(color1, color2)
ColorTheory --> Controller: Điểm màu
Controller --> API: Trả score, colors, items
API --> UI: JSON kết quả
UI -> UI: Dựng nhãn và giải thích tiếng Việt có dấu
UI --> User: Mở modal kết quả
@enduml
```

## 9. Luồng thuật toán màu

```plantuml
@startuml
start
:Nhận color1 và color2;
if (Thiếu màu?) then (Có)
  :Trả điểm 50;
  stop
endif
:Chuyển hex sang RGB;
:Chuyển RGB sang HSL;
:Tính khoảng cách hue ngắn nhất;
if (Một màu trung tính?) then (Có)
  :Điểm tối thiểu 95;
else (Không)
  if (Hue diff < 15) then (Đơn sắc)
    :Điểm 80;
  elseif (Hue diff 15-45) then (Tương đồng)
    :Điểm 90;
  elseif (Hue diff 150-180) then (Bổ túc)
    :Điểm 100;
  else (Khác)
    :Điểm 40;
  endif
endif
:Trả điểm cuối cùng;
stop
@enduml
```

## 10. Bảo mật và phân quyền

Chức năng chấm điểm phối màu không cho phép người dùng gửi ID bất kỳ để đọc item của người khác.

Backend truy vấn:

```js
WardrobeItem.find({
  _id: { $in: [firstItemId, secondItemId] },
  userId: req.user._id
})
```

Điều này có nghĩa là dù user biết ID item của người khác, backend vẫn không trả dữ liệu nếu `userId` không khớp.

## 11. Kiểm tra chức năng

Khi test chức năng chấm điểm phối màu, nên kiểm tra:

- Tủ đồ có ít nhất hai item.
- Chọn hai item khác nhau và bấm chấm điểm.
- Chọn lại cùng một item ở cả hai bên và xác nhận nút không cho xử lý hoặc backend trả lỗi.
- Chọn item màu trung tính với item màu nổi bật, điểm thường cao.
- Chọn hai màu tương đồng, điểm khá cao.
- Chọn hai màu lệch mạnh nhưng không bổ túc, điểm thấp hơn.
- Modal kết quả mở ngay, không cần cuộn xuống.
- Đóng modal và chọn cặp khác.
- Refresh tủ đồ để cập nhật item mới.

## 12. Vai trò trong đồ án

Chấm điểm phối màu là một module nhỏ nhưng có giá trị khi bảo vệ đồ án vì nó chứng minh hệ thống không chỉ lưu dữ liệu, mà còn biết dùng metadata để đưa ra đánh giá có cơ sở.

Về mặt kỹ thuật, chức năng này thể hiện:

- Xử lý dữ liệu màu từ item.
- Chuyển đổi màu hex sang RGB và HSL.
- Rule-based scoring.
- Bảo vệ dữ liệu theo user.
- UI tương tác bằng modal ảnh.
- Kết quả hiển thị trực quan.

So với AI tạo sinh, module này đơn giản hơn nhưng ổn định hơn. Nó phù hợp với định hướng chung của project: ưu tiên web nhẹ, có nhiều tính năng thực tế, dễ giải thích và không phụ thuộc hoàn toàn vào API AI.
