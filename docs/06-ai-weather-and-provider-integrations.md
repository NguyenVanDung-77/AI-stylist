# 06. Tích hợp AI, thời tiết, email và provider ngoài

Tài liệu này mô tả các tích hợp bên ngoài của project AI Stylist. Toàn bộ tích hợp đều được cấu hình qua biến môi trường, không hard-code secret trong code.

---

## 1. Nguyên tắc tích hợp chung

Project ưu tiên kiến trúc monolith nhẹ:

- Backend Express chịu trách nhiệm gọi provider ngoài.
- Frontend không gọi trực tiếp API key nhạy cảm.
- Secret nằm trong `.env`.
- Nếu provider lỗi, backend cố gắng trả fallback có kiểm soát thay vì làm crash chức năng.
- Các provider AI chỉ là lớp tăng cường, không thay thế toàn bộ rule nội bộ.

Lý do:

- Dễ chạy trên laptop sinh viên.
- Dễ demo.
- Tránh kiến trúc microservice nặng.
- Dễ thay provider khi key hết quota hoặc dịch vụ thay đổi.

---

## 2. Groq AI

### 2.1. Vai trò trong project

Groq được dùng cho các tác vụ liên quan đến ngôn ngữ và phân tích ảnh, tùy endpoint hiện tại:

- Phân tích ảnh quần áo khi upload.
- Viết giải thích cho outfit recommendation.
- Hỗ trợ AI scan trong dọn tủ.
- Gợi ý/lý giải một số nội dung dạng văn bản.

File liên quan:

- `backend/src/services/groqClient.js`
- `backend/src/controllers/upload.controller.js`
- `backend/src/controllers/recommendation.controller.js`
- `backend/src/controllers/cleanup.controller.js`

### 2.2. Xoay vòng key

Project hỗ trợ nhiều Groq key qua biến môi trường:

- `GROQ_API_KEY`
- `GROQ_API_KEYS`

Nếu dùng nhiều key, backend sẽ xoay vòng khi gặp limit hoặc lỗi tạm thời.

Cơ chế:

- Đọc danh sách key từ env.
- Chọn key để gọi request.
- Nếu gặp rate limit, lỗi mạng, timeout hoặc lỗi 5xx thì thử key khác.
- Nếu tất cả key đều lỗi thì trả lỗi có kiểm soát.

Ý nghĩa:

- Giảm tình trạng một key bị limit làm hỏng toàn bộ chức năng.
- Phù hợp với demo có nhiều thao tác upload/phân tích.

### 2.3. Lưu ý về Groq

Groq rất mạnh cho text và một số mô hình vision tùy cấu hình, nhưng không phải provider sinh ảnh try-on chính.

Trong project hiện tại:

- Groq không được xem là giải pháp mặc đồ ảo.
- Groq phù hợp để phân tích metadata và viết giải thích.
- Với try-on, project dùng adapter riêng như Mirrago/LightX/Hugging Face/Gemini Image/Replicate/FAL.

### 2.4. Quan sát tình trạng Groq và provider

Trang quản trị dùng `GET /api/admin/service-status` để kiểm tra model Groq cấu hình có xuất hiện trong danh sách model của từng key hay không. Kiểm tra này không gửi ảnh hay prompt đến Groq, không trả API key ra frontend và có cache 45 giây. LightX, OpenWeather và SMTP chỉ được báo đã/chưa cấu hình vì kiểm tra thật có thể tiêu quota, gửi email hoặc phát sinh chi phí.

---

## 3. OpenWeatherMap

### 3.1. Vai trò trong project

OpenWeatherMap cung cấp thời tiết hiện tại và dự báo.

File liên quan:

- `backend/services/weatherClient.js`
- `frontend/src/context/WeatherContext.jsx`

Endpoint liên quan:

- `GET /api/weather/current`

Các module sử dụng thời tiết:

- Dashboard.
- Recommendation.
- Outfit Plan.
- Packing List.
- Giao diện theme theo thời tiết.

### 3.2. Thành phố và tọa độ

Project có các địa điểm phổ biến như:

- Quy Nhơn
- Đà Nẵng
- Nha Trang
- TP.HCM
- Hà Nội
- Đà Lạt

Đối với Quy Nhơn, nên dùng tên/tọa độ nhất quán để tránh API trả nhầm địa điểm. Backend có thể dùng `city`, `lat`, `lon` trong location object.

### 3.3. Chuẩn hóa dữ liệu thời tiết

Provider thời tiết trả nhiều dạng mô tả. Backend chuẩn hóa về các thông tin dễ dùng hơn:

- Nhiệt độ.
- Cảm nhận thực tế.
- Mô tả thời tiết.
- Có mưa hay không.
- Trời nóng hay mát.
- Ban ngày hay ban đêm.
- Nhóm theme cho giao diện.

Ý nghĩa:

- Rule engine không cần hiểu mọi chuỗi text từ OpenWeather.
- Frontend có thể đổi nền theo thời tiết.
- Packing/outfit plan có thể dùng forecast dễ hơn.

### 3.4. Weather theme

Frontend dùng dữ liệu thời tiết để đổi màu nền:

- Trời nắng/nóng: nền vàng ấm, nhưng cần giảm chói để vẫn đọc tốt.
- Trời mát: xanh dịu.
- Trời mưa: xanh/xám nhẹ.
- Buổi tối: nền tối sang trọng, chữ và card phải tăng tương phản.

Lưu ý UX:

- Màu nền không được làm chữ khó đọc.
- Sidebar ở nền tối cần chữ sáng hơn, card trong suốt ít hơn.
- Dropdown thời tiết cần nền kính mờ hoặc nền đặc nhẹ để không nhìn xuyên chữ phía sau.

---

## 4. Phong thủy

### 4.1. Vai trò

Phong thủy là một lớp tùy chọn trong recommendation. Khi bật, hệ thống tính thông tin phong thủy từ năm sinh/ngày sinh và ngày mặc, sau đó ưu tiên màu hợp mệnh.

File liên quan:

- `backend/services/fengShui.service.js`
- `backend/controllers/recommendation.controller.js`

Dữ liệu liên quan:

- `User.birthYear`
- `User.birthDate`
- `WardrobeItem.color_family`

### 4.2. MVP

MVP không cần lịch vạn niên đầy đủ. Hệ thống tính mệnh theo năm sinh và màu ngũ hành là đủ:

- Kim
- Mộc
- Thủy
- Hỏa
- Thổ

Sau đó ánh xạ màu nên ưu tiên và màu nên hạn chế.

Lý do:

- Nhẹ.
- Dễ bảo vệ khi demo.
- Không phụ thuộc AI tự tính phong thủy.

### 4.3. Bản nâng cấp

Bản nâng cấp thêm âm lịch/can chi ngày trong backend. Nguyên tắc quan trọng:

- Backend tự tính âm lịch/can chi.
- AI không tự suy luận lịch âm.
- AI chỉ nhận kết quả đã tính sẵn để viết giải thích.

Lý do:

- Tránh AI bịa lịch âm.
- Dễ kiểm thử.
- Phù hợp với hệ thống có logic rõ ràng.

### 4.4. Cách sử dụng trong recommendation

Phong thủy không được phép lấn át hoàn toàn ngữ cảnh và thời tiết.

Ví dụ:

- Nếu đi thể thao trời nóng, ưu tiên đồ thoáng mát trước.
- Nếu màu hợp mệnh nhưng item quá nóng hoặc sai dịp thì vẫn bị trừ điểm.
- Phong thủy chỉ cộng điểm khi item đã tương đối phù hợp.

---

## 5. Email SMTP

### 5.1. Vai trò

Email được dùng cho chức năng quên mật khẩu.

File liên quan:

- `backend/services/mail.service.js`
- `backend/controllers/auth.controller.js`

### 5.2. Provider khuyến nghị

Project phù hợp dùng Brevo SMTP vì:

- Có hạn mức miễn phí phù hợp đồ án.
- Không cần cấu hình phức tạp như Gmail App Password.
- Tích hợp qua Nodemailer giống SMTP thông thường.

Biến môi trường mẫu:

```env
SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_USER=your-smtp-user
SMTP_PASS=your-smtp-password
SMTP_FROM=no-reply@yourdomain.com
```

Lưu ý:

- Không commit SMTP password lên Git.
- Không hiển thị OTP ở frontend.
- Nếu email đăng ký là giả, OTP vẫn được gửi nhưng người dùng không nhận được.

---

## 6. Google Calendar

### 6.1. Vai trò

Google Calendar được dùng trong chức năng kế hoạch outfit.

Cách tích hợp hiện tại:

- Không dùng OAuth.
- Không gọi Calendar API.
- Frontend tạo URL Google Calendar với dữ liệu sự kiện.
- Người dùng được chuyển qua Google Calendar để tự lưu.

Ý nghĩa:

- Không cần lưu permission Google.
- Không cần refresh token.
- Web không phải tự làm hệ thống thông báo.
- Google Calendar chịu trách nhiệm nhắc lịch.

### 6.2. Dữ liệu đẩy sang Calendar

Thông tin có thể đưa vào URL:

- Tên kế hoạch.
- Ngày giờ bắt đầu.
- Dịp mặc.
- Mô tả outfit.
- Thời tiết dự kiến.

---

## 7. Try-on providers

### 7.1. Vai trò

Try-on là chức năng thử đồ trên ảnh người. Vì bài toán này nặng và provider miễn phí không ổn định, project dùng kiến trúc adapter/fallback.

File liên quan:

- `backend/services/tryOnProvider.js`
- `backend/controllers/tryon.controller.js`

Dữ liệu liên quan:

- `TryOnSession`
- `WardrobeItem`

### 7.2. Provider đang được thiết kế

Project có lớp adapter cho nhiều provider:

- Mirrago
- LightX
- Gemini Image
- Hugging Face IDM-VTON
- Hugging Face CatVTON
- Replicate
- FAL
- Mock/demo

Mỗi provider có thể cần biến môi trường riêng.

Ví dụ biến môi trường:

```env
TRYON_PROVIDER_CHAIN=lightx,mirrago,huggingface,mock
MIRRAGO_CLIENT_ID=...
MIRRAGO_CLIENT_SECRET=...
LIGHTX_API_KEY=...
HUGGINGFACE_TOKEN=...
REPLICATE_API_TOKEN=...
GEMINI_API_KEYS=...
FAL_KEY=...
```

### 7.3. Chuỗi xử lý áo/quần

Do nhiều provider chỉ hỗ trợ một garment/lần, hệ thống dùng chain:

1. Món phần trên.
2. Món phần dưới.

Người dùng có thể click quần trước hoặc áo trước. Hệ thống phải tự sắp xếp lại:

- Category áo/áo khoác/váy là upper/full.
- Category quần là lower.
- Upper luôn được gửi trước.
- Lower gửi sau nếu có.

### 7.4. Fallback

Nếu provider thật lỗi, hết quota hoặc trả kết quả không hợp lệ, hệ thống có thể dùng mock/demo.

Lý do:

- Giữ luồng demo không bị vỡ.
- Cho thấy hệ thống có thiết kế adapter rõ ràng.
- Không phụ thuộc vào một provider miễn phí duy nhất.

---

## 8. Replicate, Gemini Image, LightX, Mirrago trong bối cảnh project

### 8.1. Replicate

Replicate có nhiều model image generation/editing nhưng có thể yêu cầu billing hoặc trả lỗi 402 nếu chưa có payment/credit.

Trong project:

- Được tích hợp như một provider thử nghiệm.
- Nếu lỗi 402, hệ thống bỏ qua và thử provider kế tiếp.

### 8.2. Gemini Image / Nano Banana

Gemini Image có thể sinh/chỉnh ảnh nhưng quota free có thể bằng 0 hoặc bị giới hạn theo project/model.

Trong project:

- Được xem là provider tiềm năng.
- Nếu quota không đủ, hệ thống fallback.
- Gemini/Groq cũng có thể hữu ích cho chức năng gợi ý mua đồ ngoài tủ hoặc viết lý do, không nhất thiết chỉ dùng cho try-on.

### 8.3. LightX

LightX có API liên quan đến xử lý ảnh và một số công cụ AI image.

Trong project:

- Có thể dùng làm provider try-on/image manipulation nếu endpoint phù hợp.
- Có credit giới hạn, nên không nên phụ thuộc hoàn toàn.

### 8.4. Mirrago

Mirrago chuyên hơn cho virtual try-on nhưng sandbox có ít credit.

Trong project:

- Được xem là provider chất lượng hơn nhưng hạn mức ít.
- Phù hợp làm phương án demo khi cần ảnh thật ổn định.

---

## 9. Chiến lược fallback tổng thể

Vì các provider miễn phí/trial thường không ổn định, project áp dụng chiến lược:

1. Rule engine nội bộ luôn chạy trước với recommendation/packing/report.
2. AI chỉ tăng cường giải thích hoặc xử lý ảnh.
3. Try-on gọi theo provider chain.
4. Nếu provider lỗi, trả thông báo rõ ràng và dùng demo nếu cần.
5. Lỗi provider được ghi nhận để admin dashboard thống kê.

Chiến lược này phù hợp với đồ án vì thể hiện tư duy hệ thống thực tế, không phụ thuộc mù quáng vào API bên ngoài.

