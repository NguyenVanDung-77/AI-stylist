# Tóm tắt nhanh ba chức năng mới

> Mục đích của tài liệu này là giúp người đọc nắm nhanh ba chức năng được bổ sung gần đây vào AI Stylist. Nội dung ưu tiên góc nhìn sản phẩm và nghiệp vụ; không yêu cầu phải hiểu sâu về code trước khi đọc.

## 1. Kiểm tra tình trạng dịch vụ

### Chức năng là gì?

Đây là khu vực trong trang Quản trị giúp admin biết hệ thống đang sẵn sàng đến đâu trước khi demo hoặc khi một chức năng AI có dấu hiệu không hoạt động. Màn hình hiển thị trạng thái của Backend API, MongoDB, Groq dùng cho văn bản, Groq dùng để phân tích ảnh, LightX thử đồ, OpenWeather và SMTP đặt lại mật khẩu.

Trạng thái không chỉ là “có key hay không”. Với MongoDB, hệ thống kiểm tra kết nối thực tế. Với Groq, hệ thống kiểm tra từng key cấu hình có còn phản hồi và model cấu hình có khả dụng hay không. LightX, OpenWeather và SMTP chỉ được báo đã/chưa cấu hình để tránh tiêu quota, gửi email thật hoặc phát sinh chi phí khi chỉ kiểm tra.

### Vì sao chọn chức năng này?

AI Stylist phụ thuộc vào nhiều dịch vụ bên ngoài. Khi Groq đổi model, key hết hạn hoặc database gặp lỗi, người dùng thường chỉ thấy một thông báo chung như “AI chưa khả dụng”. Điều đó khiến việc xác định nguyên nhân mất thời gian, nhất là khi cần trình bày đồ án.

Chức năng này biến việc kiểm tra từ thao tác kỹ thuật trong terminal thành một màn hình trực quan cho admin. Nhờ đó có thể biết nhanh lỗi nằm ở backend, database, key Groq hay chỉ là một provider chưa được cấu hình.

### Ý tưởng giải quyết

Hệ thống gom các phép kiểm tra an toàn vào một endpoint quản trị. Kết quả chỉ trả về trạng thái, mô tả ngắn, model phản hồi và số lượng key Groq hợp lệ; tuyệt đối không gửi API key, mật khẩu SMTP hay chuỗi kết nối database về trình duyệt.

Kết quả được lưu tạm trong thời gian ngắn để không gọi Groq liên tục khi người dùng mở lại trang. Nút **Kiểm tra lại** sẽ yêu cầu kiểm tra mới ngay lập tức.

### Người dùng nhìn thấy gì?

- Thẻ trạng thái xanh/đỏ/vàng cho từng dịch vụ.
- Mô tả dễ hiểu về lý do sẵn sàng, chưa cấu hình hoặc không phản hồi.
- Với Groq: model đang được kiểm tra và số key phản hồi được.
- Nút kiểm tra lại dành cho admin.

### Các file nên đọc

- `frontend/src/pages/AdminDashboard.jsx`: giao diện và nút kiểm tra lại.
- `backend/src/routes/admin.routes.js`: khai báo API trạng thái dịch vụ.
- `backend/src/controllers/admin.controller.js`: lớp xử lý request quản trị.
- `backend/src/services/serviceStatus.service.js`: nơi tổng hợp trạng thái các dịch vụ.
- `backend/.env.example`: tên các biến cấu hình, không chứa key thật.

---

## 2. Cá nhân hóa gợi ý outfit từ phản hồi

### Chức năng là gì?

Sau khi hệ thống gợi ý một outfit, người dùng có thể chọn **Hợp gu**, **Chưa hợp** hoặc đánh giá từ 1 đến 5 sao. Những phản hồi này được lưu lại để các lần gợi ý tiếp theo phù hợp hơn với sở thích thực tế của từng người.

Ví dụ, nếu người dùng nhiều lần đánh giá tích cực outfit theo phong cách Casual và Minimalist, có màu sáng hoặc trung tính, hệ thống sẽ tăng nhẹ ưu tiên cho các đặc điểm đó. Nếu người dùng thường phản hồi không phù hợp với một kiểu màu hoặc phong cách, các lựa chọn tương tự sẽ bị giảm ưu tiên.

### Vì sao chọn chức năng này?

Một bộ rule chung có thể tạo outfit hợp thời tiết và đúng dịp, nhưng chưa chắc đã hợp gu cá nhân. Hai người có cùng tủ đồ vẫn có thể thích cách phối rất khác nhau. Nếu hệ thống chỉ dựa vào metadata tủ đồ, nó sẽ dừng ở mức “hợp lý” thay vì thực sự “hợp người mặc”.

Phản hồi trực tiếp là tín hiệu rõ nhất mà không cần xây dựng mô hình học máy phức tạp hay thu thập dữ liệu bên ngoài. Người dùng càng sử dụng và phản hồi, hệ thống càng hiểu xu hướng lựa chọn của chính họ.

### Ý tưởng giải quyết

Hệ thống tổng hợp phản hồi outfit, lịch sử mặc có đánh giá, các món yêu thích và hồ sơ phong cách. Từ đó, nó nhận biết xu hướng về phong cách, nhóm màu, form dáng, loại đồ, mùa và dịp mặc.

Phần cá nhân hóa chỉ đóng vai trò **điều chỉnh điểm có giới hạn** cho outfit ứng viên, từ `-18` đến `+18` điểm. Vì vậy nó không thể làm hệ thống bỏ qua các nguyên tắc cứng như mặc áo khoác dày trong trời nóng hoặc chọn đồ không phù hợp với dịp. Đây là cách cân bằng giữa sở thích cá nhân và tính hợp lý của gợi ý.

Khi người dùng bấm đổi một món trong outfit, hệ thống cũng ghi nhận đây là một tín hiệu nhẹ để hiểu món nào chưa phù hợp trong ngữ cảnh đó.

### Người dùng nhìn thấy gì?

- Nút **Hợp gu**, **Chưa hợp** và đánh giá sao ở kết quả outfit.
- Thông báo phản hồi đã được ghi nhận.
- Khối “Cá nhân hóa đang hoạt động” mô tả ngắn các xu hướng hệ thống đã học.
- Nhãn cộng/trừ điểm gu cá nhân khi phản hồi đã ảnh hưởng đến điểm gợi ý.

### Các file nên đọc

- `frontend/src/pages/Recommendation.jsx`: phần giao diện phản hồi và hiển thị cá nhân hóa.
- `backend/src/routes/recommendation.routes.js`: API nhận phản hồi.
- `backend/src/controllers/recommendation.controller.js`: tạo outfit, lưu phản hồi và đổi món.
- `backend/src/services/personalization.service.js`: tổng hợp tín hiệu và điều chỉnh điểm.
- `backend/src/models/RecommendationFeedback.js`: cấu trúc dữ liệu phản hồi.
- `backend/src/models/Outfit.js`: nơi lưu điểm điều chỉnh cá nhân hóa của outfit.

---

## 3. Phát hiện ảnh trang phục gần trùng trong Dọn tủ

### Chức năng là gì?

Trang Dọn tủ hiện có thêm khả năng cảnh báo các ảnh trang phục rất giống nhau. Mục tiêu là giúp người dùng phát hiện trường hợp upload cùng một món hai lần, lưu ảnh gần như giống nhau hoặc có hai món quá tương tự để xem lại.

Chức năng này không tự xóa bất kỳ trang phục nào. Hệ thống chỉ đưa ra nhóm cần đối chiếu, hiển thị món nên xem lại, món dùng để so sánh và mức độ giống nhau. Quyết định giữ hay xóa vẫn thuộc về người dùng.

### Vì sao chọn chức năng này?

Dọn tủ chỉ dựa vào metadata có một giới hạn: hai ảnh giống nhau nhưng người dùng nhập metadata khác nhau có thể không được nhận ra. Ngược lại, chỉ vì hai món cùng màu không có nghĩa là chúng trùng nhau.

Ví dụ quan trọng là quần dài xám và quần short xám. Chúng có thể cùng màu nhưng phục vụ hai tình huống khác nhau: quần dài phù hợp hơn với thời tiết mát, mưa hoặc cần chỉn chu; quần short phù hợp với nắng nóng và vận động. Vì vậy không thể gợi ý xóa chỉ dựa trên màu.

### Ý tưởng giải quyết

Hệ thống tạo một “dấu vân tay ảnh” gọn nhẹ gọi là dHash cho ảnh local. Dấu vân tay này cho phép so sánh cấu trúc tổng quát của hai ảnh để phát hiện chúng gần giống nhau mà không cần gửi ảnh sang AI hoặc dịch vụ bên ngoài.

Để hạn chế cảnh báo sai, chỉ những cặp cùng loại đồ, cùng vai trò độ dài và cùng vai trò mùa mới được đem so sánh. Chẳng hạn, quần dài và quần short sẽ không bị đưa vào cùng một nhóm chỉ vì màu hoặc ảnh gần nhau. Ảnh cũ chưa có dấu vân tay được bổ sung khi người dùng quét Dọn tủ, nếu file ảnh local còn tồn tại.

### Người dùng nhìn thấy gì?

- Nhóm có nhãn **Ảnh gần trùng** trong trang Dọn tủ.
- Mức độ tương đồng và lý do đây chỉ là cảnh báo cần kiểm tra.
- Hai item đặt cạnh nhau để so sánh trực quan.
- Có thể tick chọn item trên giao diện, nhưng không có xóa tự động.
- Card vẫn dễ đọc khi giao diện chuyển sang theme tối theo thời tiết.

### Các file nên đọc

- `frontend/src/pages/WardrobeCleanup.jsx`: giao diện nhóm cảnh báo và thao tác chọn item.
- `frontend/src/index.css`: xử lý độ tương phản của Dọn tủ khi dùng theme tối.
- `backend/src/routes/cleanup.routes.js`: các API Dọn tủ.
- `backend/src/controllers/cleanup.controller.js`: quy tắc gom nhóm, tạo cảnh báo và bổ sung hash ảnh cũ.
- `backend/src/services/imageHash.service.js`: tạo dHash và so sánh ảnh.
- `backend/src/controllers/upload.controller.js`: tạo hash khi lưu ảnh trang phục mới.
- `backend/src/models/WardrobeItem.js`: trường `image_hash` lưu dấu vân tay ảnh.

---

## Liên hệ giữa ba chức năng

Ba chức năng giải quyết ba khía cạnh khác nhau nhưng bổ trợ cho nhau. Trang trạng thái dịch vụ giúp admin biết các thành phần bên ngoài có sẵn sàng hay không. Phản hồi outfit làm hệ thống dần hợp gu hơn trong quá trình sử dụng. Phát hiện ảnh gần trùng giúp dữ liệu tủ đồ sạch hơn; dữ liệu sạch lại là nền tảng để gợi ý outfit và cá nhân hóa chính xác hơn.

Tóm lại, đây không phải ba tính năng rời rạc: một tính năng giúp quan sát độ sẵn sàng của hệ thống, một tính năng cải thiện chất lượng gợi ý theo con người, và một tính năng nâng chất lượng dữ liệu đầu vào.
