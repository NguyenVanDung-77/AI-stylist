# Hướng Dẫn Cài Đặt Và Cấu Hình API Key

Tài liệu này hướng dẫn cài đặt project AI Stylist trên một máy mới sau khi nhận mã nguồn dạng `.zip`, đồng thời hướng dẫn cấu hình các API key cần thiết để hệ thống hoạt động đầy đủ. Project gồm hai phần độc lập: backend Node.js/Express và frontend React/Vite. Vì vậy, khi cài trên máy mới cần cài package cho cả backend và frontend.

## 1. Yêu Cầu Chuẩn Bị

Máy chạy project cần có các thành phần sau:

- Node.js và npm.
- MongoDB local hoặc một MongoDB URI từ dịch vụ bên ngoài.
- Trình duyệt web hiện đại như Chrome, Edge hoặc Firefox.
- API key cho các dịch vụ ngoài nếu muốn dùng đầy đủ chức năng AI.

Các chức năng cơ bản như đăng ký, đăng nhập, quản lý tủ đồ, xem danh sách trang phục và một số rule fallback có thể chạy khi chưa cấu hình đầy đủ AI key. Tuy nhiên, các chức năng phân tích ảnh, sinh giải thích AI, gợi ý thông minh, thời tiết thật và thử đồ ảo cần key tương ứng.

## 2. Cấu Trúc Chạy Project

Project có hai thư mục chính cần chạy riêng:

```text
ai-styling-assistant/
+-- backend/
|   +-- package.json
|   +-- server.js
|   +-- .env
+-- frontend/
    +-- package.json
    +-- .env
```

Backend mặc định chạy tại:

```text
http://localhost:5000
```

Frontend mặc định chạy tại:

```text
http://localhost:5173
```

Trong mã nguồn hiện tại, frontend đang gọi API backend trực tiếp qua `http://localhost:5000`. Vì vậy, khi chạy local nên giữ backend ở port `5000` để frontend hoạt động đúng mà không cần sửa code.

## 3. Cài Đặt Project Trên Máy Mới

### 3.1. Giải nén mã nguồn

Giải nén file `.zip` vào một thư mục bất kỳ, ví dụ:

```text
D:\ai-styling-assistant
```

Sau khi giải nén, mở terminal tại thư mục gốc của project.

### 3.2. Cài package cho backend

Chạy các lệnh sau:

```powershell
cd backend
npm install
```

Lệnh `npm install` trong thư mục backend sẽ cài các thư viện server như Express, Mongoose, JWT, Groq SDK, Nodemailer, Multer, Sharp và các package liên quan.

### 3.3. Cài package cho frontend

Mở terminal khác hoặc quay lại thư mục gốc rồi chạy:

```powershell
cd frontend
npm install
```

Lệnh `npm install` trong thư mục frontend sẽ cài React, Vite, React Router, Axios, Lucide React, TailwindCSS và các package giao diện liên quan.

Backend và frontend có hai file `package.json` riêng, nên bắt buộc cần chạy `npm install` ở cả hai thư mục khi cài project trên máy mới.

## 4. Cấu Hình File `.env`

Project đọc cấu hình từ file `.env`. Backend dùng file:

```text
backend/.env
```

Frontend dùng file:

```text
frontend/.env
```

Nếu trong project chỉ có file `.env.example`, có thể sao chép file mẫu thành `.env` rồi điền giá trị thật. Không nên đưa API key thật vào tài liệu, ảnh chụp màn hình hoặc repository công khai.

## 5. Cấu Hình Backend `.env`

Tạo hoặc cập nhật file `backend/.env` theo mẫu dưới đây. Các giá trị trong dấu `<...>` cần được thay bằng thông tin thật của môi trường chạy.

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/smart_wardrobe
JWT_SECRET=<chuoi_bi_mat_de_ky_token>
ADMIN_EMAIL=
APP_NAME=AI Stylist

GOOGLE_CLIENT_ID=

GROQ_API_KEYS=
GROQ_API_KEY=
GROQ_VISION_MODEL=qwen/qwen3.8-27b
GROQ_TEXT_MODEL=qwen/qwen3.8-27b
GROQ_TIMEOUT_MS=45000

OPENWEATHER_API_KEYS=
OPENWEATHER_API_KEY=

TRYON_PROVIDER=lightx
TRYON_PROVIDER_CHAIN=lightx,mock
TRYON_FALLBACK_TO_MOCK=true

LIGHTX_API_KEY=
LIGHTX_TIMEOUT_MS=120000
LIGHTX_POLL_MS=3000

SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=
SMTP_PASS=
SMTP_FROM="AI Stylist <no-reply@example.com>"

AUTH_RATE_LIMIT_WINDOW_MS=900000
AUTH_RATE_LIMIT_MAX=80
LOGIN_RATE_LIMIT_WINDOW_MS=900000
LOGIN_RATE_LIMIT_MAX=12
REGISTER_RATE_LIMIT_WINDOW_MS=3600000
REGISTER_RATE_LIMIT_MAX=5
PASSWORD_RESET_RATE_LIMIT_WINDOW_MS=900000
PASSWORD_RESET_RATE_LIMIT_MAX=5
```

Các provider thử đồ khác như Mirrago, Hugging Face, Gemini, Replicate và FAL cũng có biến cấu hình trong `backend/.env.example`. Nếu không dùng các provider đó thì có thể để trống.

## 6. Cấu Hình Groq API Key

Groq được backend dùng cho các chức năng AI liên quan đến phân tích ảnh trang phục, sinh giải thích outfit, gợi ý món cần mua và hỗ trợ phân tích dọn tủ. Key Groq được đặt trong `backend/.env`.

Nếu chỉ có một key, có thể điền:

```env
GROQ_API_KEY=<groq_api_key>
```

Nếu có nhiều key để xoay tua, nên điền vào `GROQ_API_KEYS` và phân tách các key bằng dấu phẩy:

```env
GROQ_API_KEYS=<groq_key_1>,<groq_key_2>,<groq_key_3>
```

Hệ thống hiện tại đọc cả `GROQ_API_KEYS` và `GROQ_API_KEY`. Khi có nhiều key, backend sẽ xoay vòng key và thử key tiếp theo nếu gặp lỗi có thể thử lại như hết quota, rate limit, lỗi 401/403, lỗi 429 hoặc lỗi server. Cách cấu hình nhiều key giúp hệ thống ổn định hơn khi demo nhiều lần.

Sau khi thay key Groq, cần dừng backend và chạy lại:

```powershell
cd backend
npm run dev
```

Nếu backend log lỗi dạng `Invalid API Key`, `expired_api_key`, `401`, `403`, `rate limit` hoặc `quota`, cần kiểm tra lại key Groq trong `backend/.env`, lưu file và khởi động lại backend.

Tài khoản admin có thể mở trang `Quản trị` và dùng khu vực **Tình trạng dịch vụ** để xem backend/MongoDB có phản hồi, Groq có thấy model cấu hình hay không và các provider khác đã được cấu hình chưa. Màn hình này không hiển thị key, không gửi email kiểm tra, không tạo ảnh thử đồ và có cache tối đa 45 giây; nút **Kiểm tra lại** gọi `?refresh=true` để kiểm tra ngay.

## 7. Cấu Hình LightX Cho Chức Năng Thử Đồ Ảo

LightX được dùng cho chức năng thử đồ ảo tại trang Thử đồ. Với cấu hình hiện tại, backend gọi LightX qua biến:

```env
LIGHTX_API_KEY=<lightx_api_key>
```

Để ưu tiên LightX làm provider thử đồ chính, cấu hình thêm:

```env
TRYON_PROVIDER=lightx
TRYON_PROVIDER_CHAIN=lightx,mock
TRYON_FALLBACK_TO_MOCK=true
```

Ý nghĩa các biến:

- `LIGHTX_API_KEY`: API key lấy từ tài khoản LightX.
- `TRYON_PROVIDER=lightx`: đặt provider mặc định là LightX.
- `TRYON_PROVIDER_CHAIN=lightx,mock`: hệ thống thử LightX trước; nếu lỗi và fallback được bật thì có thể chuyển sang mock để không làm giao diện bị đứng.
- `TRYON_FALLBACK_TO_MOCK=true`: cho phép fallback khi provider thật không khả dụng.
- `LIGHTX_TIMEOUT_MS=120000`: thời gian chờ tối đa khi LightX xử lý ảnh.
- `LIGHTX_POLL_MS=3000`: khoảng thời gian giữa mỗi lần backend kiểm tra trạng thái xử lý từ LightX.

Nếu tài khoản LightX chỉ có 10 request, mỗi lần tạo ảnh thử đồ thật có thể tiêu tốn quota của LightX. Khi quota hết, LightX có thể trả lỗi và backend sẽ ghi log lỗi tương ứng. Trong trường hợp cần demo ổn định, nên kiểm tra quota trước khi demo và hạn chế bấm tạo ảnh thử đồ nhiều lần liên tục.

Sau khi điền hoặc thay `LIGHTX_API_KEY`, cần khởi động lại backend:

```powershell
cd backend
npm run dev
```

Frontend không cần key LightX vì toàn bộ key LightX được giữ ở backend để tránh lộ key trên trình duyệt.

## 8. Cấu Hình OpenWeather

OpenWeather được dùng để lấy thời tiết hiện tại và dự báo thời tiết phục vụ gợi ý outfit, kế hoạch mặc đồ và các chức năng có yếu tố thời tiết.

Nếu chỉ có một key:

```env
OPENWEATHER_API_KEY=<openweather_api_key>
```

Nếu có nhiều key:

```env
OPENWEATHER_API_KEYS=<key_1>,<key_2>,<key_3>
```

Backend hiện tại cũng hỗ trợ xoay tua nhiều key OpenWeather. Khi không có key thời tiết, một số màn hình vẫn chạy nhưng dữ liệu thời tiết thật có thể không được cập nhật.

## 9. Cấu Hình Đăng Nhập Google

Chức năng đăng nhập Google cần cấu hình ở cả backend và frontend.

Trong `backend/.env`:

```env
GOOGLE_CLIENT_ID=<google_oauth_client_id>
```

Trong `frontend/.env`:

```env
VITE_GOOGLE_CLIENT_ID=<google_oauth_client_id>
```

Hai giá trị này nên giống nhau. Sau khi thay `frontend/.env`, cần khởi động lại frontend vì Vite chỉ nạp biến môi trường khi start dev server.

```powershell
cd frontend
npm run dev
```

Nếu chưa cấu hình Google Client ID, hệ thống vẫn có thể đăng nhập bằng email và mật khẩu, nhưng nút đăng nhập Google sẽ không hoạt động đúng.

## 10. Cấu Hình SMTP Cho Quên Mật Khẩu

Chức năng quên mật khẩu gửi mã OTP qua email bằng SMTP. Các biến cần cấu hình trong `backend/.env`:

```env
SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=<smtp_login>
SMTP_PASS=<smtp_key_or_password>
SMTP_FROM="AI Stylist <no-reply@example.com>"
```

Nếu dùng email thật và SMTP cấu hình đúng, người dùng có thể nhận mã OTP để đặt lại mật khẩu. Nếu tài khoản dùng email giả hoặc email không tồn tại, hệ thống vẫn có thể tạo tài khoản theo luồng email/mật khẩu, nhưng người dùng sẽ không nhận được mã OTP khi quên mật khẩu.

Sau khi thay cấu hình SMTP, cần khởi động lại backend.

## 11. Khởi Động Hệ Thống

### 11.1. Chạy backend

Mở terminal thứ nhất:

```powershell
cd backend
npm run dev
```

Khi backend chạy đúng, terminal sẽ hiển thị tương tự:

```text
Backend server running on port 5000
MongoDB Connected Successfully
```

Có thể kiểm tra nhanh backend bằng trình duyệt:

```text
http://localhost:5000/health
```

Kết quả mong đợi:

```json
{
  "status": "ok",
  "service": "backend (monolithic)"
}
```

### 11.2. Chạy frontend

Mở terminal thứ hai:

```powershell
cd frontend
npm run dev
```

Vite sẽ hiển thị địa chỉ truy cập, thường là:

```text
http://localhost:5173
```

Mở địa chỉ này trên trình duyệt để sử dụng hệ thống.

## 12. Kiểm Tra Sau Khi Cấu Hình

Sau khi chạy backend và frontend, nên kiểm tra lần lượt:

1. Đăng ký hoặc đăng nhập tài khoản.
2. Mở trang Tủ đồ và kiểm tra danh sách trang phục.
3. Upload một ảnh trang phục để kiểm tra Groq phân tích ảnh.
4. Vào trang Outfit và tạo gợi ý để kiểm tra gợi ý, giải thích và rule fallback.
5. Vào trang Cần mua để kiểm tra gợi ý mua thêm.
6. Vào trang Dọn tủ để kiểm tra phân tích trùng lặp, phong cách và lý do đề xuất.
7. Vào trang Thử đồ, upload ảnh người và chọn trang phục để kiểm tra LightX.
8. Kiểm tra khu vực thời tiết ở sidebar hoặc trang có gợi ý theo thời tiết.

Nếu một chức năng AI chưa hoạt động, cần ưu tiên kiểm tra terminal backend vì lỗi key, quota hoặc provider thường được ghi tại backend log.

## 13. Lỗi Thường Gặp Và Cách Xử Lý

### 13.1. Backend báo lỗi MongoDB

Nếu backend không kết nối được MongoDB, kiểm tra:

- MongoDB local đã được bật chưa.
- `MONGODB_URI` trong `backend/.env` có đúng không.
- Nếu dùng MongoDB Atlas, IP hiện tại đã được whitelist chưa.

Với MongoDB local, URI mặc định là:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/smart_wardrobe
```

### 13.2. Frontend báo không gọi được API

Kiểm tra backend có đang chạy ở port `5000` không. Frontend hiện đang gọi backend qua:

```text
http://localhost:5000
```

Nếu đổi backend sang port khác, cần sửa các URL API trong frontend hoặc đưa backend về lại `PORT=5000`.

### 13.3. Lỗi `Invalid API Key` hoặc `expired_api_key`

Đây thường là lỗi từ Groq hoặc provider AI. Cách xử lý:

- Kiểm tra key có bị hết hạn, sai hoặc bị thừa khoảng trắng không.
- Nếu dùng nhiều key, kiểm tra cách phân tách bằng dấu phẩy.
- Lưu lại file `backend/.env`.
- Dừng backend và chạy lại `npm run dev`.

### 13.4. LightX không tạo ảnh thử đồ

Kiểm tra:

- `LIGHTX_API_KEY` đã được điền đúng trong `backend/.env`.
- `TRYON_PROVIDER_CHAIN` có chứa `lightx`.
- Tài khoản LightX còn request hay không.
- Ảnh người và ảnh trang phục có rõ, đúng định dạng và không quá khó xử lý không.
- Backend log có báo lỗi quota, lỗi key hoặc timeout không.

Nếu LightX hết quota, cần thay key còn quota hoặc đợi tài khoản được cấp thêm request.

### 13.5. Đăng nhập Google không hoạt động

Kiểm tra:

- `GOOGLE_CLIENT_ID` trong `backend/.env`.
- `VITE_GOOGLE_CLIENT_ID` trong `frontend/.env`.
- Đã khởi động lại cả backend và frontend sau khi thay key chưa.
- Google OAuth Client có cho phép origin `http://localhost:5173` không.

### 13.6. Quên mật khẩu không gửi mã OTP

Kiểm tra:

- SMTP đã được cấu hình đúng chưa.
- Email người nhận có tồn tại thật không.
- SMTP provider có chặn đăng nhập, hết quota hoặc yêu cầu app password không.
- Backend log có lỗi xác thực SMTP không.

## 14. Lưu Ý Khi Đóng Gói Và Gửi Project

Khi nén project gửi sang máy khác, nên lưu ý:

- Không đưa `node_modules` vào file `.zip` vì thư mục này rất nặng và có thể cài lại bằng `npm install`.
- Không đưa key thật lên repository công khai.
- Nếu gửi project cho người khác tự chạy, nên gửi kèm file `.env.example` và tài liệu này.
- Nếu bắt buộc gửi kèm `.env` để demo nhanh, chỉ nên gửi qua kênh riêng tư và thay key sau khi demo xong.
- Không chụp hoặc chia sẻ màn hình chứa API key thật.

## 15. Tóm Tắt Cài Đặt Nhanh

Các lệnh cài đặt và chạy nhanh:

```powershell
cd backend
npm install
npm run dev
```

Mở terminal thứ hai:

```powershell
cd frontend
npm install
npm run dev
```

Các file cần cấu hình chính:

```text
backend/.env
frontend/.env
```

Các key quan trọng nhất:

```env
GROQ_API_KEYS=<groq_key_1>,<groq_key_2>
LIGHTX_API_KEY=<lightx_key>
OPENWEATHER_API_KEY=<openweather_key>
GOOGLE_CLIENT_ID=<google_client_id>
VITE_GOOGLE_CLIENT_ID=<google_client_id>
SMTP_USER=<smtp_user>
SMTP_PASS=<smtp_password_or_key>
```

Sau khi thay bất kỳ biến nào trong `.env`, cần khởi động lại tiến trình tương ứng. Thay biến trong `backend/.env` thì khởi động lại backend. Thay biến trong `frontend/.env` thì khởi động lại frontend.
