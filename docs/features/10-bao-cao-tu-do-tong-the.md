# 10. Báo cáo tủ đồ tổng thể

## 1. Mục tiêu chức năng

Báo cáo tủ đồ tổng thể là chức năng chấm điểm và phân tích chất lượng tủ đồ của người dùng. Thay vì chỉ hiển thị số lượng món đồ, hệ thống đánh giá tủ đồ theo nhiều khía cạnh có ý nghĩa thực tế:

- Độ đa dạng màu.
- Độ cân bằng giữa áo, quần, giày, áo khoác.
- Độ phù hợp với phong cách cá nhân.
- Độ sẵn sàng theo thời tiết.
- Độ trùng lặp giữa các món.

Mục tiêu của chức năng này là giúp người dùng hiểu rõ tủ đồ của mình đang mạnh ở đâu, thiếu gì, trùng lặp gì và nên cải thiện theo hướng nào. Đây cũng là chức năng làm rõ chất “hệ thống thông minh” của project: dữ liệu tủ đồ được chuyển thành báo cáo, điểm số và gợi ý hành động.

Trong project hiện tại, báo cáo được tính bằng rule ở backend. Chức năng này không gọi Groq, Gemini hay provider AI tạo sinh. Điều này giúp báo cáo nhanh, ổn định, nhẹ và dễ giải thích khi demo đồ án.

## 2. Phạm vi hiện tại

Báo cáo tủ đồ hiện hỗ trợ:

- Lấy toàn bộ item trong tủ đồ của user.
- Lấy hồ sơ phong cách cá nhân nếu đã có.
- Tính điểm tổng từ 5 nhóm điểm.
- Thống kê số lượng món chính.
- Thống kê màu phổ biến, style phổ biến, category phổ biến và mùa phổ biến.
- Phát hiện nhóm món trùng lặp theo metadata.
- Sinh gợi ý cải thiện tủ đồ dựa trên điểm thấp.
- Hiển thị báo cáo bằng giao diện card, thanh điểm và nhóm ảnh.

Chức năng hiện chưa có:

- Lưu lịch sử báo cáo theo thời gian.
- So sánh báo cáo theo tháng.
- Export PDF.
- Dùng AI tạo đoạn phân tích dài.
- Chấm điểm bằng mô hình học máy.

## 3. Các file liên quan

### Backend

- `backend/src/controllers/wardrobe.controller.js`
  - Chứa hàm `buildWardrobeReport`.
  - Chứa API `getWardrobeReport`.
  - Chứa logic tính điểm, phát hiện trùng lặp và sinh gợi ý.

- `backend/src/routes/wardrobe.routes.js`
  - Khai báo route:
    - `GET /api/wardrobe/report`

- `backend/src/models/WardrobeItem.js`
  - Nguồn dữ liệu chính cho báo cáo.
  - Cung cấp category, style, color family, season, favorite, image.

- `backend/src/models/StyleProfile.js`
  - Cung cấp hồ sơ phong cách cá nhân để tính điểm `styleFit`.

### Frontend

- `frontend/src/pages/WardrobeReport.jsx`
  - Trang hiển thị báo cáo tủ đồ.
  - Gọi API report.
  - Hiển thị điểm tổng, 5 điểm thành phần, cấu trúc tủ đồ, gợi ý cải thiện và nhóm trùng.

- `frontend/src/App.jsx`
  - Điều hướng sidebar đến trang Báo cáo.

- `frontend/src/App.jsx`
  - Khai báo route frontend cho trang báo cáo.

## 4. Nguồn dữ liệu đầu vào

### 4.1. WardrobeItem

File: `backend/src/models/WardrobeItem.js`

Các trường được báo cáo sử dụng nhiều nhất:

| Trường | Vai trò trong báo cáo |
| --- | --- |
| `category` | Xác định món là áo, quần, giày, áo khoác, váy, phụ kiện. |
| `style` | Tính phong cách phổ biến và độ khớp với hồ sơ cá nhân. |
| `color_family` | Tính đa dạng màu và phát hiện màu trùng. |
| `season` | Đánh giá khả năng dùng theo mùa/thời tiết. |
| `isFavorite` | Đếm số món yêu thích. |
| `image_url` | Hiển thị ảnh trong nhóm trùng lặp. |
| `createdAt` | Sắp xếp item mới trước. |

### 4.2. StyleProfile

File: `backend/src/models/StyleProfile.js`

Các trường dùng để tính độ phù hợp phong cách:

| Trường | Vai trò |
| --- | --- |
| `preferredStyles` | Danh sách style user thích. |
| `preferredColors` | Danh sách nhóm màu user thích. |
| `preferredFits` | Có thể dùng mở rộng cho phân tích form dáng. |
| `commonOccasions` | Có thể dùng mở rộng để xem tủ có bám bối cảnh thường mặc không. |

Trong logic hiện tại, `preferredStyles` và `preferredColors` ảnh hưởng trực tiếp đến điểm `styleFit`.

## 5. API báo cáo

Route:

```http
GET /api/wardrobe/report
```

Controller:

```js
getWardrobeReport
```

Response chính:

```json
{
  "report": {
    "totalScore": 82,
    "scores": {
      "colorDiversity": 80,
      "categoryBalance": 75,
      "styleFit": 90,
      "weatherReadiness": 85,
      "duplication": 80
    },
    "counts": {
      "total": 17,
      "favorites": 0,
      "tops": 8,
      "bottoms": 7,
      "shoes": 0,
      "outerwear": 2
    },
    "topColors": [],
    "topStyles": [],
    "topCategories": [],
    "topSeasons": [],
    "duplicateGroups": [],
    "suggestions": []
  }
}
```

Trường thực tế có thể thay đổi theo dữ liệu trong database, nhưng cấu trúc trên là cấu trúc chính mà frontend đang sử dụng.

## 6. Quy trình backend

Hàm trung tâm:

```js
buildWardrobeReport(userId)
```

Quy trình xử lý:

1. Lấy toàn bộ `WardrobeItem` của user.
2. Lấy `StyleProfile` của user nếu có.
3. Đếm số lượng màu, style, category và mùa.
4. Gom category về nhóm chuẩn bằng `categoryGroup`.
5. Tính 5 nhóm điểm.
6. Phát hiện nhóm món trùng bằng `findDuplicateGroups`.
7. Tạo gợi ý cải thiện bằng `buildReportSuggestions`.
8. Trả về object `report`.

## 7. Chuẩn hóa category

Backend dùng hàm `categoryGroup(category)` để gom nhiều kiểu category về nhóm chuẩn.

Ví dụ:

| Giá trị đầu vào | Nhóm chuẩn |
| --- | --- |
| `Tops`, `Ao`, `shirt`, `tshirt` | `top` |
| `Outerwear`, `Khoac`, `ao khoac` | `top` |
| `Bottoms`, `Quan`, `pants`, `shorts`, `jeans` | `bottom` |
| `Shoes`, `Giay` | `shoes` |
| `Dresses`, `Vay`, `dam` | `dress` |
| `Accessories`, `phu kien` | `accessory` |

Lý do cần chuẩn hóa:

- Database có thể chứa cả mã tiếng Anh và mã tiếng Việt không dấu.
- AI phân tích ảnh có thể trả metadata khác nhau.
- Báo cáo cần nhóm ổn định để tính điểm chính xác hơn.

## 8. Các nhóm điểm

### 8.1. Điểm đa dạng màu

Key:

```js
colorDiversity
```

Ý nghĩa:

- Đánh giá tủ đồ có đủ nhóm màu hay không.
- Ưu tiên có màu trung tính để dễ phối.
- Giảm điểm nếu một màu chiếm ưu thế quá lớn.

Các yếu tố chính:

- Số lượng nhóm màu khác `Unknown`.
- Tỷ lệ màu trung tính.
- Mức độ lệch về màu chủ đạo.

Frontend hiển thị label:

```text
Đa dạng màu
```

### 8.2. Điểm cân bằng món

Key:

```js
categoryBalance
```

Ý nghĩa:

- Đánh giá tủ có đủ các nhóm đồ cơ bản hay không.
- Tủ đồ hợp lý nên có áo, quần, giày và một số lớp ngoài.

Các yếu tố chính:

- Có món phần trên.
- Có món phần dưới.
- Có giày.
- Có áo khoác/lớp ngoài.
- Tỷ lệ áo và quần không quá lệch.

Frontend hiển thị label:

```text
Cân bằng món
```

### 8.3. Điểm hợp phong cách

Key:

```js
styleFit
```

Ý nghĩa:

- Đánh giá tủ đồ có bám với hồ sơ cá nhân không.
- Nếu user đã cập nhật `StyleProfile`, hệ thống so sánh item với style và màu yêu thích.
- Nếu chưa có profile rõ ràng, backend dùng độ đa dạng style/màu làm fallback.

Các yếu tố chính:

- Tỷ lệ item có style nằm trong `preferredStyles`.
- Tỷ lệ item có color family nằm trong `preferredColors`.
- Fallback theo số lượng style và màu nếu user chưa cấu hình sở thích.

Frontend hiển thị label:

```text
Hợp phong cách
```

### 8.4. Điểm sẵn sàng thời tiết

Key:

```js
weatherReadiness
```

Ý nghĩa:

- Đánh giá tủ đồ có đủ món dùng cho các điều kiện thời tiết khác nhau không.
- Hỗ trợ các chức năng gợi ý outfit và packing list.

Các yếu tố chính:

- Món phù hợp trời nóng/mùa hè.
- Món phù hợp mưa/lạnh.
- Món dùng được bốn mùa.
- Độ đa dạng season.

Frontend hiển thị label:

```text
Sẵn sàng thời tiết
```

### 8.5. Điểm ít trùng lặp

Key:

```js
duplication
```

Ý nghĩa:

- Đánh giá tủ đồ có quá nhiều món giống nhau không.
- Nếu nhiều item cùng category, style, màu và mùa, điểm sẽ giảm.

Backend phát hiện trùng bằng hàm:

```js
findDuplicateGroups(items)
```

Frontend hiển thị label:

```text
Ít trùng lặp
```

## 9. Cách tính điểm tổng

Backend tính `totalScore` bằng trung bình của 5 điểm thành phần:

- `colorDiversity`.
- `categoryBalance`.
- `styleFit`.
- `weatherReadiness`.
- `duplication`.

Sau đó điểm được clamp trong khoảng hợp lệ để tránh vượt biên.

Điểm tổng không phải là điểm tuyệt đối về thời trang. Nó là chỉ số tham khảo về mức độ đầy đủ, cân bằng và dễ phối của tủ đồ dựa trên metadata hiện có.

## 10. Phát hiện nhóm trùng lặp

Hàm:

```js
findDuplicateGroups(items)
```

Logic:

1. Với mỗi item, tạo một key gồm:
   - Nhóm category chuẩn.
   - Style đã chuẩn hóa.
   - Color family đã chuẩn hóa.
   - Season đã chuẩn hóa.
2. Gom các item có cùng key vào một nhóm.
3. Chỉ giữ nhóm có từ 2 món trở lên.
4. Sắp xếp nhóm theo số lượng giảm dần.
5. Lấy tối đa 6 nhóm.
6. Trả về title, count và danh sách item rút gọn.

Ví dụ nhóm trùng:

```text
Quần Sáng màu
```

Ý nghĩa:

- Người dùng có nhiều quần cùng nhóm màu sáng.
- Hệ thống không tự xóa món nào.
- Báo cáo chỉ gợi ý người dùng xem lại.

## 11. Gợi ý cải thiện

Hàm:

```js
buildReportSuggestions(scores, duplicateGroups, items)
```

Gợi ý được tạo dựa trên điểm thấp:

| Điều kiện | Gợi ý |
| --- | --- |
| `categoryBalance < 70` | Bổ sung nhóm món còn thiếu như giày, quần basic hoặc áo dễ phối. |
| `colorDiversity < 70` | Thêm màu trung tính và một màu nhấn. |
| `weatherReadiness < 70` | Bổ sung đồ mùa hè, đồ đi mưa hoặc áo khoác mỏng. |
| `duplication < 75` và có nhóm trùng | Giữ món đẹp/dễ phối nhất, xem lại món còn lại. |
| `styleFit < 70` | Cập nhật profile hoặc ưu tiên mua món đúng style yêu thích. |
| Tủ có ít hơn 8 món | Bổ sung thêm item cơ bản để gợi ý outfit ổn định hơn. |
| Không có vấn đề rõ | Tủ đồ khá cân bằng, nên tập trung Lookbook và lịch mặc. |

Gợi ý này là rule-based, có thể giải thích rõ ràng khi demo.

## 12. Thiết kế frontend

File: `frontend/src/pages/WardrobeReport.jsx`

Trang báo cáo gồm các vùng chính:

1. Header
   - Tên trang: `Báo cáo tủ đồ`.
   - Mô tả: `Chấm điểm tủ đồ tổng thể`.
   - Nút làm mới.

2. Card điểm tổng
   - Hiển thị `totalScore / 100`.
   - Có thanh tiến độ.
   - Hiển thị số món và số món yêu thích.

3. Các card điểm thành phần
   - Đa dạng màu.
   - Cân bằng món.
   - Hợp phong cách.
   - Sẵn sàng thời tiết.
   - Ít trùng lặp.

4. Cấu trúc tủ đồ
   - Hiển thị category phổ biến bằng thanh ngang.
   - Hiển thị nhóm màu phổ biến bằng chip.

5. Gợi ý cải thiện
   - Hiển thị danh sách gợi ý sinh từ backend.

6. Nhóm món nên xem lại
   - Hiển thị các nhóm trùng lặp.
   - Mỗi nhóm hiển thị ảnh một vài item liên quan.

## 13. Quy tắc hiển thị tiếng Việt

Frontend và backend đều có mapping nhãn để tránh hiển thị mã dữ liệu thô.

Ví dụ:

| Mã dữ liệu | Hiển thị |
| --- | --- |
| `Tops` | Áo |
| `Bottoms` | Quần |
| `Outerwear` | Áo khoác |
| `Shoes` | Giày |
| `Casual` | Thường ngày |
| `Minimalist` | Tối giản |
| `Formal` | Trang trọng |
| `Streetwear` | Đường phố |
| `Trung tinh` | Trung tính |
| `Sang mau` | Sáng màu |
| `Toi mau` | Tối màu |
| `Noi bat` | Nổi bật |

Điều này giúp báo cáo đọc tự nhiên hơn, dù database vẫn có thể lưu mã ổn định.

## 14. Biểu đồ tuần tự: mở trang báo cáo

```plantuml
@startuml
actor "Người dùng" as User
participant "WardrobeReport.jsx" as FE
participant "GET /api/wardrobe/report" as API
participant "wardrobe.controller" as C
database "WardrobeItem" as W
database "StyleProfile" as S

User -> FE: Mở trang Báo cáo
FE -> API: GET /api/wardrobe/report
API -> C: getWardrobeReport(req)
C -> C: buildWardrobeReport(req.user._id)
C -> W: find({ userId }).sort({ createdAt: -1 })
C -> S: findOne({ userId })
C -> C: Đếm category, style, màu, mùa
C -> C: Tính 5 nhóm điểm
C -> C: findDuplicateGroups(items)
C -> C: buildReportSuggestions(scores, duplicateGroups, items)
C --> API: { report }
API --> FE: JSON
FE -> FE: Hiển thị điểm, gợi ý và nhóm trùng
@enduml
```

## 15. Biểu đồ tuần tự: phát hiện nhóm trùng

```plantuml
@startuml
participant "buildWardrobeReport" as R
participant "findDuplicateGroups" as D

R -> D: Truyền danh sách WardrobeItem
D -> D: Chuẩn hóa category bằng categoryGroup()
D -> D: Chuẩn hóa style, color_family, season
D -> D: Tạo key = category + style + màu + mùa
D -> D: Gom item theo key
D -> D: Giữ nhóm có từ 2 item trở lên
D -> D: Sắp xếp theo số lượng giảm dần
D -> D: Lấy tối đa 6 nhóm
D --> R: duplicateGroups
R -> R: Tính điểm duplication và gợi ý xem lại
@enduml
```

## 16. Bảo mật và phân quyền

Báo cáo tủ đồ tuân theo quyền user hiện tại:

- API dùng `req.user._id` để lấy item.
- User chỉ xem báo cáo của chính mình.
- Không nhận `userId` từ frontend.
- Không trả dữ liệu của user khác.
- Báo cáo chỉ đọc dữ liệu, không tự chỉnh sửa hoặc xóa item.

Đây là chức năng phân tích read-only, nên rủi ro nghiệp vụ thấp hơn các chức năng tạo/xóa dữ liệu.

## 17. Liên kết với các chức năng khác

Báo cáo tủ đồ liên kết với:

- Upload và phân tích quần áo
  - Metadata của item càng đầy đủ thì báo cáo càng chính xác.

- Quản lý tủ đồ
  - Người dùng chỉnh category, màu, style, season để cải thiện điểm.

- Hồ sơ người dùng
  - Style profile ảnh hưởng đến điểm `styleFit`.

- Wishlist / Cần mua
  - Gợi ý thiếu giày, thiếu áo basic hoặc thiếu nhóm màu có thể chuyển thành món cần mua.

- Dọn tủ
  - Nhóm trùng trong báo cáo cũng là dữ liệu hữu ích để dọn tủ.

- Packing List
  - Điểm sẵn sàng thời tiết phản ánh tủ có đủ món cho chuyến đi hay không.

## 18. Checklist kiểm thử

Nên kiểm thử các trường hợp sau:

1. User chưa có món đồ.
   - Kỳ vọng: báo cáo không lỗi, hiển thị trạng thái trống hoặc điểm thấp hợp lý.

2. User có nhiều áo nhưng ít quần.
   - Kỳ vọng: điểm cân bằng món giảm và có gợi ý bổ sung.

3. User không có giày.
   - Kỳ vọng: `counts.shoes = 0` và có thể xuất hiện gợi ý bổ sung giày.

4. User có nhiều món cùng category, style, màu và mùa.
   - Kỳ vọng: xuất hiện nhóm trùng trong `duplicateGroups`.

5. User có profile phong cách.
   - Kỳ vọng: điểm `styleFit` phản ánh mức khớp với style/màu yêu thích.

6. User không có profile phong cách.
   - Kỳ vọng: backend dùng fallback, không lỗi.

7. Nhấn làm mới trên giao diện.
   - Kỳ vọng: frontend gọi lại API và cập nhật báo cáo.

8. User A không xem được báo cáo của User B.
   - Kỳ vọng: API luôn lọc theo user hiện tại.

9. Dữ liệu có mã không dấu như `Trung tinh`, `Sang mau`.
   - Kỳ vọng: giao diện hiển thị `Trung tính`, `Sáng màu`.

10. Dữ liệu có category tiếng Anh như `Tops`, `Bottoms`.
    - Kỳ vọng: giao diện hiển thị `Áo`, `Quần`.

## 19. Hạn chế và hướng nâng cấp

Hạn chế hiện tại:

- Điểm số là heuristic/rule-based, chưa phải mô hình AI học từ dữ liệu lớn.
- Chưa lưu snapshot báo cáo theo thời gian.
- Chưa có biểu đồ tiến bộ theo tuần/tháng.
- Chưa có export PDF.
- Chưa tự động tạo wishlist từ gợi ý trong báo cáo nếu người dùng chưa bấm thêm.

Hướng nâng cấp hợp lý:

- Lưu báo cáo định kỳ để so sánh tủ đồ theo thời gian.
- Cho phép chuyển từng gợi ý thành wishlist item.
- Thêm biểu đồ radar cho 5 nhóm điểm.
- Kết hợp wear history để tính món ít dùng chính xác hơn.
- Dùng Groq/Gemini viết phần nhận xét tự nhiên từ object report, nhưng vẫn giữ backend rule là nguồn tính toán chính.
