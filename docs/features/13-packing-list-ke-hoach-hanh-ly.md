# 13. Packing List / Kế hoạch xếp hành lý

## 1. Mục tiêu chức năng

Packing List là chức năng giúp người dùng chuẩn bị hành lý cho một chuyến đi dựa trên tủ đồ hiện có. Thay vì người dùng phải tự nhớ cần mang áo nào, quần nào, có cần áo khoác hay vật dụng dự phòng không, hệ thống sẽ dùng dữ liệu tủ đồ, số ngày đi, điểm đến, kiểu chuyến đi và dự báo thời tiết để đề xuất một kế hoạch vali gọn hơn.

Chức năng này giải quyết một nhu cầu thực tế: khi đi du lịch, công tác, nghỉ dưỡng hoặc đến nơi có thời tiết khác với nơi đang ở, người dùng thường mang quá nhiều đồ hoặc thiếu món quan trọng. Packing List giúp giảm tình trạng đó bằng cách chọn outfit theo ngày, gom các món cần mang, loại bớt món lặp không cần thiết và nhắc thêm vật dụng thiết yếu.

Trong project hiện tại, chức năng Packing List được thiết kế theo hướng nhẹ và ổn định:

- Không dùng microservice.
- Không dùng AI tạo sinh để viết kế hoạch.
- Không lưu kế hoạch packing vào database.
- Không phụ thuộc Google Calendar hoặc notification.
- Dùng rule backend, dữ liệu tủ đồ và API thời tiết để tạo kết quả tức thời.

Điểm quan trọng khi trình bày đồ án là chức năng này thể hiện rõ khả năng kết hợp nhiều nguồn dữ liệu: metadata quần áo, dự báo thời tiết, ngữ cảnh chuyến đi và rule phối đồ. Đây là một chức năng thực tế, dễ demo và không làm kiến trúc bị nặng.

## 2. Phạm vi hiện tại

Packing List hiện hỗ trợ:

- Chọn điểm đến có sẵn.
- Nhập điểm đến khác nếu điểm đến không nằm trong dropdown.
- Khi nhập điểm đến khác, dropdown điểm đến có sẵn sẽ bị vô hiệu hóa để tránh nhập hai điểm đến cùng lúc.
- Chọn ngày bắt đầu chuyến đi.
- Nhập số ngày đi.
- Giới hạn số ngày xử lý từ 1 đến 14 ngày ở backend.
- Chọn kiểu chuyến đi bằng chip: du lịch phố, đi biển, công tác, nghỉ dưỡng, nơi mát/lạnh.
- Nhập ghi chú dịp đi hoặc ngữ cảnh bổ sung.
- Lấy dự báo thời tiết theo từng ngày của chuyến đi.
- Chọn outfit theo từng ngày dựa trên áo, quần/váy, giày và áo khoác nếu phù hợp.
- Tạo checklist vali theo nhóm: áo, quần/váy, áo khoác/lớp ngoài, giày.
- Tạo nhóm vật dụng thêm như đồ lót, tất/vớ, đồ ngủ, túi đồ bẩn, ô hoặc áo mưa, kem chống nắng, kính mát, phụ kiện lịch sự.
- Cho người dùng tick từng món trong checklist.
- Hiển thị gợi ý xếp vali.
- Hiển thị lý do ngắn cho từng outfit theo ngày.

Packing List hiện chưa hỗ trợ:

- Lưu nhiều kế hoạch hành lý theo lịch sử.
- Chỉnh sửa từng outfit trong packing list sau khi tạo.
- Tự động đồng bộ sang lịch hoặc hệ thống nhắc nhở.
- Tính trọng lượng vali.
- Tính giới hạn hành lý theo hãng bay.
- Gợi ý mua đồ trực tiếp từ sàn thương mại điện tử.
- Gọi Groq/Gemini để viết đoạn giải thích dài.

Các điểm chưa có này không phải lỗi. Đây là giới hạn có chủ ý để giữ MVP nhẹ, đúng với hướng monolith Node.js Express và React hiện tại.

## 3. Các file liên quan

### Backend

- `backend/src/controllers/packing.controller.js`
  - Chứa toàn bộ logic tạo kế hoạch xếp hành lý.
  - Đọc tủ đồ của user.
  - Phân nhóm item theo loại đồ.
  - Suy luận ngữ cảnh chuyến đi.
  - Lấy dự báo thời tiết cho từng ngày.
  - Chấm điểm outfit theo màu sắc, thời tiết, ngữ cảnh và mức lặp.
  - Sinh checklist vali, vật dụng thêm và tips.

- `backend/src/routes/packing.routes.js`
  - Khai báo route API cho Packing List.
  - Route chính hiện tại là `POST /generate`.

- `backend/server.js`
  - Mount route Packing List vào hệ thống API.
  - Route được bảo vệ bởi middleware xác thực giống các module user khác.

- `backend/src/models/WardrobeItem.js`
  - Nguồn dữ liệu chính của Packing List.
  - Cung cấp thông tin category, style, color family, season, material, warmth level, length, image URL và trạng thái yêu thích.

- `backend/src/services/weatherClient.js`
  - Cung cấp hàm lấy dự báo thời tiết.
  - Packing List dùng `fetchForecastWeather` để lấy dữ liệu gần ngày cần mặc.

- `backend/src/services/colorTheory.js`
  - Cung cấp hàm `calculateColorHarmonyScore`.
  - Packing List dùng điểm hài hòa màu giữa phần trên và phần dưới để tăng chất lượng outfit.

### Frontend

- `frontend/src/pages/PackingList.jsx`
  - Trang giao diện chính của chức năng Packing List.
  - Quản lý form nhập điểm đến, số ngày, ngày bắt đầu, loại chuyến đi và ghi chú.
  - Gọi API tạo packing list.
  - Hiển thị outfit theo ngày, checklist vali và gợi ý xếp vali.

- `frontend/src/App.jsx`
  - Chứa layout ứng dụng sau đăng nhập.
  - Sidebar có mục điều hướng đến trang `Hành lý`.

- `frontend/src/App.jsx`
  - Khai báo route frontend cho trang Packing List.

## 4. Dữ liệu đầu vào

Frontend gửi request đến backend với các trường chính:

```json
{
  "destination": {
    "id": "quy-nhon",
    "label": "Quy Nhơn",
    "city": "Quy Nhon,VN",
    "lat": 13.782,
    "lon": 109.219
  },
  "customDestination": "",
  "days": 3,
  "startDate": "2026-07-29",
  "tripType": "city",
  "customOccasion": "đi họp lớp cuối tuần"
}
```

Ý nghĩa các trường:

- `destination`: điểm đến chọn từ danh sách có sẵn.
- `customDestination`: điểm đến tự nhập. Nếu trường này có giá trị, backend ưu tiên dùng điểm đến tự nhập.
- `days`: số ngày chuyến đi, backend giới hạn từ 1 đến 14.
- `startDate`: ngày bắt đầu chuyến đi.
- `tripType`: kiểu chuyến đi, ví dụ `city`, `beach`, `business`, `resort`, `cool`.
- `customOccasion`: ghi chú tự do để bổ sung ngữ cảnh.

## 5. API backend

### Endpoint

```http
POST /api/packing/generate
```

### Điều kiện truy cập

Người dùng phải đăng nhập. Backend lấy user hiện tại từ `req.user`.

### Response thành công

Backend trả về một object chứa thông tin tổng hợp:

```json
{
  "destination": "Quy Nhơn",
  "days": 3,
  "startDate": "2026-07-29T00:00:00.000Z",
  "context": "city",
  "weatherSummary": {
    "avgTemp": 34,
    "hasRain": true,
    "label": "Quy Nhơn"
  },
  "dailyOutfits": [],
  "packingList": [],
  "essentials": [],
  "tips": []
}
```

Trong đó:

- `dailyOutfits`: danh sách outfit theo từng ngày.
- `packingList`: các nhóm món cần mang lấy từ tủ đồ.
- `essentials`: vật dụng thêm không nhất thiết có trong tủ đồ.
- `tips`: gợi ý xếp vali.

### Response lỗi đáng chú ý

Nếu tủ đồ không đủ dữ liệu để tạo outfit, backend trả về:

```json
{
  "error": "Tủ đồ cần ít nhất 1 áo và 1 quần/váy để tạo packing list."
}
```

Nếu server gặp lỗi trong quá trình xử lý, backend trả về:

```json
{
  "error": "Không thể tạo kế hoạch xếp hành lý."
}
```

## 6. Luồng xử lý backend

### Bước 1: Chuẩn hóa input

Controller đọc dữ liệu từ `req.body`, sau đó chuẩn hóa:

- `days` được ép về số và giới hạn trong khoảng 1 đến 14.
- `startDate` được chuyển thành đối tượng `Date`.
- `destinationLabel` lấy từ `customDestination`, nếu không có thì lấy từ `destination.label`.
- `context` được suy luận từ `tripType`, điểm đến và ghi chú.

### Bước 2: Lấy tủ đồ của user

Backend truy vấn:

```js
WardrobeItem.find({ userId }).sort({ isFavorite: -1, createdAt: -1 })
```

Việc lọc theo `userId` đảm bảo người dùng chỉ dùng dữ liệu tủ đồ của chính mình.

### Bước 3: Phân loại item

Các item được chia thành nhóm:

- Phần trên: `Tops`, `Ao`.
- Phần dưới: `Bottoms`, `Quan`, `Dresses`, `Vay`.
- Lớp ngoài: `Outerwear`, `Khoac`.
- Giày: `Shoes`, `Giay`.

Nếu thiếu phần trên hoặc phần dưới, Packing List không thể tạo outfit theo ngày.

### Bước 4: Lấy dự báo thời tiết theo từng ngày

Với mỗi ngày trong chuyến đi, backend tạo một thời điểm mục tiêu vào khoảng giữa ngày và gọi `fetchForecastWeather`.

Nếu người dùng chọn điểm đến có sẵn, backend có thể dùng `city`, `lat`, `lon` của điểm đến đó. Nếu người dùng tự nhập điểm đến, backend dùng tên điểm đến tự nhập để gọi thời tiết.

Dữ liệu thời tiết được dùng để biết:

- Nhiệt độ.
- Cảm nhận thực tế.
- Có mưa hay không.
- Mô tả thời tiết.

### Bước 5: Chấm điểm outfit

Backend duyệt các cặp phần trên và phần dưới, sau đó chấm điểm bằng các yếu tố:

- Điểm hài hòa màu sắc.
- Điểm phù hợp thời tiết.
- Điểm phù hợp ngữ cảnh chuyến đi.
- Điểm cộng nếu món được yêu thích.
- Điểm trừ nếu món đã được dùng nhiều lần trong cùng packing list.

Cách làm này giúp hệ thống không chọn đi chọn lại cùng một outfit cho nhiều ngày, đồng thời vẫn ưu tiên món phù hợp.

### Bước 6: Thêm áo khoác hoặc giày nếu cần

Backend có thể thêm:

- Áo khoác/lớp ngoài nếu trời mưa, trời lạnh hoặc ngữ cảnh là nơi mát/lạnh.
- Giày nếu tủ đồ có nhóm giày phù hợp.

Nếu tủ đồ chưa có giày, kết quả vẫn tạo được outfit, nhưng checklist nhóm giày có thể trống.

### Bước 7: Gom checklist vali

Sau khi có các outfit theo ngày, backend gom item trùng thành danh sách duy nhất. Nhờ vậy nếu một chiếc áo được dùng cho hai ngày, checklist vẫn chỉ cần mang một chiếc đó.

Các nhóm checklist gồm:

- Áo.
- Quần/Váy.
- Áo khoác/lớp ngoài.
- Giày.

### Bước 8: Thêm vật dụng thiết yếu

Backend sinh thêm danh sách vật dụng không phụ thuộc trực tiếp vào tủ đồ:

- Đồ lót.
- Tất/vớ.
- Đồ ngủ gọn nhẹ.
- Túi đồ bẩn.
- Ô nhỏ hoặc áo mưa mỏng nếu có mưa.
- Kem chống nắng và kính mát nếu trời nóng hoặc đi biển.
- Thắt lưng/phụ kiện lịch sự nếu đi công tác.

## 7. Rule ngữ cảnh chuyến đi

Backend suy luận `context` từ `tripType`, điểm đến và ghi chú:

- `beach`: dùng khi đi biển, ra đảo hoặc nội dung có từ liên quan đến biển.
- `business`: dùng khi công tác, họp, gặp khách hàng.
- `cool`: dùng khi đi nơi lạnh, núi hoặc Đà Lạt.
- `resort`: dùng khi nghỉ dưỡng.
- `city`: mặc định cho du lịch phố hoặc trường hợp chung.

Các context này ảnh hưởng trực tiếp đến điểm item:

- Đi biển ưu tiên đồ thoáng, quần short, màu sáng hoặc pastel.
- Công tác ưu tiên formal, minimalist và hạn chế quần short.
- Nơi lạnh ưu tiên áo khoác và đồ dài.
- Nghỉ dưỡng ưu tiên chất liệu thoáng và màu sáng.
- Du lịch phố ưu tiên casual, minimalist, dễ mặc.

## 8. Rule thời tiết

Packing List hiện dùng các rule thời tiết chính:

- Khi nhiệt độ cảm nhận từ 30 độ C trở lên:
  - Giảm điểm áo khoác.
  - Giảm điểm đồ có độ ấm cao.
  - Tăng điểm đồ mùa hè hoặc bốn mùa.
  - Tăng điểm quần ngắn và chất liệu thoáng.

- Khi nhiệt độ cảm nhận từ 20 độ C trở xuống:
  - Tăng điểm áo khoác.
  - Tăng điểm đồ có độ ấm cao.
  - Tăng điểm đồ mùa thu, đông hoặc bốn mùa.
  - Giảm điểm đồ quá ngắn.

- Khi có mưa:
  - Tăng điểm áo khoác/lớp ngoài.
  - Tăng điểm giày.
  - Tăng điểm đồ mùa thu, đông hoặc bốn mùa.
  - Giảm điểm quần ngắn.

## 9. Thiết kế giao diện

Trang Packing List gồm ba phần chính.

### Form tạo vali

Người dùng nhập:

- Điểm đến có sẵn.
- Điểm đến khác.
- Ngày bắt đầu.
- Số ngày.
- Kiểu chuyến đi.
- Ghi chú dịp đi.

Điểm đến có sẵn và điểm đến khác được thiết kế loại trừ nhau. Khi người dùng nhập điểm đến khác, dropdown điểm đến có sẵn bị khóa để tránh mâu thuẫn logic.

### Kết quả outfit theo ngày

Sau khi tạo vali, trang hiển thị từng ngày với:

- Thứ/ngày.
- Thời tiết dự báo.
- Điểm outfit.
- Các item trong outfit.
- Lý do chọn outfit.

Mục này giúp người dùng biết mỗi ngày nên mặc gì, không chỉ biết cần bỏ gì vào vali.

### Checklist vali

Checklist được đặt ở bên phải để người dùng vừa xem outfit vừa tick món đã chuẩn bị. Mỗi dòng checklist có:

- Checkbox.
- Ảnh item nếu có.
- Tên item.
- Thông tin ngắn như style và nhóm màu.

Với vật dụng thêm, checklist hiển thị tên và ghi chú thay vì ảnh item.

## 10. Luồng xử lý trên giao diện

```plantuml
@startuml
actor "Người dùng" as User
participant "PackingList.jsx" as UI
participant "API /api/packing/generate" as API
participant "packing.controller.js" as Controller
database "WardrobeItem" as Wardrobe
participant "weatherClient" as Weather
participant "colorTheory" as Color

User -> UI: Nhập điểm đến, số ngày, ngày bắt đầu, kiểu chuyến đi
User -> UI: Bấm "Tạo vali"
UI -> API: POST thông tin chuyến đi
API -> Controller: Chuyển request đã xác thực
Controller -> Wardrobe: Lấy tủ đồ theo userId
Wardrobe --> Controller: Danh sách item
loop Mỗi ngày trong chuyến đi
  Controller -> Weather: Lấy dự báo gần ngày mục tiêu
  Weather --> Controller: Nhiệt độ, mưa, mô tả
  Controller -> Color: Tính điểm hài hòa màu cho cặp áo/quần
  Color --> Controller: Điểm màu sắc
  Controller -> Controller: Chấm điểm outfit theo weather/context/usage
end
Controller -> Controller: Gom checklist và vật dụng thêm
Controller --> API: Trả dailyOutfits, packingList, essentials, tips
API --> UI: JSON kết quả
UI --> User: Hiển thị outfit theo ngày và checklist vali
@enduml
```

## 11. Kiểm tra chức năng

Khi test Packing List, nên kiểm tra các trường hợp sau:

- Tủ đồ có ít nhất một áo và một quần/váy.
- Tạo vali với điểm đến có sẵn.
- Nhập điểm đến khác và xác nhận dropdown có sẵn bị vô hiệu hóa.
- Tạo vali 1 ngày.
- Tạo vali nhiều ngày.
- Chọn kiểu `Đi biển` và kiểm tra hệ thống ưu tiên đồ thoáng, ngắn, sáng màu.
- Chọn kiểu `Công tác` và kiểm tra hệ thống hạn chế đồ quá casual hoặc quần short.
- Chọn kiểu `Nơi mát/lạnh` và kiểm tra hệ thống thêm áo khoác nếu có.
- Tạo vali khi tủ đồ chưa có giày.
- Tick checklist và refresh lại trang để biết checklist hiện chỉ là trạng thái giao diện, chưa lưu database.

## 12. Vai trò trong đồ án

Packing List làm cho hệ thống vượt ra khỏi mức “quản lý tủ đồ cơ bản”. Chức năng này cho thấy project có khả năng dùng dữ liệu đã lưu để hỗ trợ một tình huống thực tế: chuẩn bị đồ đi xa.

Về mặt kỹ thuật, đây là module đáng trình bày vì nó kết hợp:

- CRUD dữ liệu tủ đồ.
- Rule engine nhẹ.
- Tính điểm màu sắc.
- Dự báo thời tiết.
- Tối ưu theo số ngày.
- UI checklist có tương tác.

Chức năng này cũng phù hợp với định hướng sản phẩm: web nhẹ, nhiều tính năng hữu dụng, không phụ thuộc hoàn toàn vào AI tạo sinh.
