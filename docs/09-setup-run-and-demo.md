# 09. Hướng dẫn cài đặt, chạy và demo

Tài liệu này hướng dẫn cách chạy project AI Stylist ở môi trường local để phát triển và demo đồ án.

---

## 1. Yêu cầu môi trường

Cần cài:

- Node.js phiên bản phù hợp với Vite/React và Express hiện tại.
- npm.
- MongoDB local hoặc MongoDB Atlas.
- Git.
- Trình duyệt Chrome/Edge.

Khuyến nghị:

- Máy RAM 8GB vẫn chạy được vì project là monolith nhẹ.
- Không cần GPU local.
- Các tác vụ AI nặng được gọi qua API provider ngoài hoặc fallback.

---

## 2. Cấu trúc thư mục

```text
ai-styling-assistant/
├── backend/
├── frontend/
├── docs/
└── README.md
```

Backend và frontend chạy riêng:

- Backend Express: API và kết nối database.
- Frontend Vite: giao diện React.

---

## 3. Cài dependency

### 3.1. Backend

```bash
cd backend
npm install
```

### 3.2. Frontend

```bash
cd frontend
npm install
```

---

## 4. Cấu hình backend `.env`

Tạo file:

```text
backend/.env
```

Biến môi trường tối thiểu:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/ai_stylist
JWT_SECRET=replace-with-a-long-random-secret
ADMIN_EMAIL=admin_stylist@gmail.com
GOOGLE_CLIENT_ID=your-google-oauth-client-id.apps.googleusercontent.com
```

Biến cho Groq:

```env
GROQ_API_KEY=
GROQ_API_KEYS=
```

Biến cho OpenWeather:

```env
OPENWEATHER_API_KEY=
OPENWEATHER_API_KEYS=
DEFAULT_WEATHER_CITY=Quy Nhon,VN
```

Biến cho email SMTP:

```env
SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_USER=your-smtp-user
SMTP_PASS=your-smtp-password
SMTP_FROM=no-reply@yourdomain.com
```

Biến cho try-on provider:

```env
TRYON_PROVIDER_CHAIN=lightx,mirrago,huggingface,mock
LIGHTX_API_KEY=
MIRRAGO_CLIENT_ID=
MIRRAGO_CLIENT_SECRET=
HUGGINGFACE_TOKEN=
REPLICATE_API_TOKEN=
GEMINI_API_KEYS=
FAL_KEY=
```

Lưu ý:

- Không commit file `.env`.
- Không đưa key thật vào tài liệu public.
- Nếu không có key AI, nhiều chức năng vẫn chạy bằng rule/fallback nhưng chất lượng AI sẽ giảm.

---

## 5. Cấu hình frontend `.env`

Tạo file:

```text
frontend/.env
```

Nội dung mẫu:

```env
VITE_API_URL=http://localhost:5000
VITE_GOOGLE_CLIENT_ID=your-google-oauth-client-id.apps.googleusercontent.com
```

Nếu frontend đang dùng base URL mặc định trong `api.js` thì `VITE_API_URL` có thể không cần thiết. Riêng đăng nhập Google cần `VITE_GOOGLE_CLIENT_ID` để Google Identity Services render nút đăng nhập trên trình duyệt.

Khi tạo OAuth Client ID trong Google Cloud Console, cần thêm origin frontend local:

```text
http://localhost:5173
```

Nếu muốn test bằng `127.0.0.1`, cần thêm origin riêng:

```text
http://127.0.0.1:5173
```

Flow hiện tại không dùng client secret ở frontend. Backend chỉ cần `GOOGLE_CLIENT_ID` để xác minh `credential` do Google trả về.

---

## 6. Chạy backend

```bash
cd backend
npm run dev
```

Backend mặc định chạy ở:

```text
http://localhost:5000
```

Kiểm tra health:

```text
http://localhost:5000/health
```

---

## 7. Chạy frontend

```bash
cd frontend
npm run dev
```

Frontend thường chạy ở:

```text
http://localhost:5173
```

Nếu port bị chiếm, Vite có thể tự chuyển sang port khác.

---

## 8. Build kiểm tra

### 8.1. Backend

Backend không có bước build vì chạy Node trực tiếp.

Có thể kiểm tra nhanh bằng:

```bash
cd backend
npm test
```

Hiện tại script test backend chỉ là placeholder, chưa có automated test đầy đủ.

### 8.2. Frontend

```bash
cd frontend
npm run build
```

Nếu build thành công, Vite tạo thư mục dist.

---

## 9. Tài khoản demo

Project có phân quyền user/admin. Khi demo có thể dùng:

- Một tài khoản user thường.
- Một tài khoản admin.

Không nên ghi mật khẩu thật vào tài liệu public. Nếu cần demo nội bộ, có thể tạo tài khoản bằng chức năng đăng ký hoặc seed dữ liệu local.

Quy tắc admin:

- Admin cố định dựa trên `ADMIN_EMAIL`.
- Super admin không nên bị khóa hoặc hạ quyền.

---

## 10. Luồng demo khuyến nghị

### 10.1. Demo user thường

1. Đăng nhập bằng user thường.
2. Mở Dashboard để xem tổng quan tủ đồ.
3. Vào Tủ đồ để xem item, filter, phân trang.
4. Vào Thêm đồ để upload 1-3 ảnh, cho AI phân tích và chỉnh metadata.
5. Vào Outfit để chọn dịp, nhập chi tiết ngữ cảnh và tạo gợi ý.
6. Lưu outfit.
7. Bấm “mặc hôm nay” hoặc vào Lịch mặc để ghi lại outfit.
8. Vào Lookbook để thêm outfit vào album.
9. Vào Cần mua để xem gợi ý thiếu món.
10. Vào Báo cáo và Insight để xem phân tích.
11. Vào Hành lý để tạo packing list.
12. Vào Kế hoạch để tạo lịch outfit tương lai và mở Google Calendar.
13. Vào Thử đồ để test provider/fallback.

### 10.2. Demo admin

1. Đăng nhập admin.
2. Vào Quản trị.
3. Xem thống kê tổng user, item, outfit, AI errors.
4. Xem top category/style/occasion.
5. Xem provider try-on.
6. Quản lý user.
7. Kiểm tra super admin cố định.
8. Quản lý taxonomy.

---

## 11. Các trường hợp demo cần chuẩn bị trước

Để demo đẹp, nên chuẩn bị:

- Ít nhất 10-20 item trong tủ đồ.
- Có đủ áo và quần.
- Có ít nhất một áo khoác.
- Có vài nhóm màu: trung tính, sáng màu, tối màu, nổi bật.
- Có vài style: thường ngày, tối giản, đường phố, trang trọng, thể thao.
- Có item mùa hè/mưa/bốn mùa.
- Có vài outfit đã lưu.
- Có ít nhất một wear log.
- Có vài wishlist item.
- Có vài lookbook collection.

Lý do:

- Nếu tủ đồ quá ít, recommendation/report/insight/packing sẽ ít dữ liệu.
- Một số chức năng thông minh cần dữ liệu đủ đa dạng để thể hiện tốt.

---

## 12. Lỗi thường gặp khi chạy

### 12.1. Không kết nối được MongoDB

Kiểm tra:

- MongoDB local đã chạy chưa.
- `MONGODB_URI` đúng chưa.
- Nếu dùng Atlas, IP đã được whitelist chưa.

### 12.2. Frontend gọi API lỗi

Kiểm tra:

- Backend đã chạy chưa.
- `VITE_API_URL` đúng chưa.
- CORS backend có cho phép frontend không.
- Token đăng nhập còn hợp lệ không.

### 12.3. AI không phân tích được ảnh

Nguyên nhân có thể:

- Chưa cấu hình Groq key.
- Key bị limit.
- Ảnh định dạng provider không hỗ trợ.
- Provider lỗi tạm thời.

Cách xử lý:

- Kiểm tra env key.
- Thử lại với JPG/PNG/WebP.
- Kiểm tra log backend.
- Dùng fallback/manual metadata.

### 12.4. Try-on trả demo/fallback

Nguyên nhân có thể:

- Provider hết quota.
- Provider yêu cầu billing.
- Provider public queue lỗi.
- Ảnh không hợp lệ.
- Model chỉ hỗ trợ một garment/lần.

Đây là hành vi có dự phòng, không phải crash.

### 12.5. Email quên mật khẩu không gửi

Kiểm tra:

- SMTP env đã cấu hình chưa.
- Brevo đã verify sender/domain chưa.
- Email nhận có thật không.
- Log backend có lỗi SMTP không.

---

## 13. Gợi ý trình bày trong báo cáo đồ án

Có thể trình bày project theo hướng:

- Vấn đề thực tế: người dùng có nhiều quần áo nhưng khó phối, khó quản lý, hay mua trùng, không biết mặc gì theo thời tiết/dịp.
- Giải pháp: web AI Stylist quản lý tủ đồ, phân tích metadata, gợi ý outfit, dọn tủ, lập kế hoạch, packing list, lịch mặc và báo cáo cá nhân.
- Kiến trúc: monolith nhẹ, React frontend, Express backend, MongoDB, AI provider qua adapter.
- Điểm mạnh: nhiều chức năng liên kết dữ liệu, rule engine, weather-aware, phong thủy optional, admin dashboard.
- Giới hạn: try-on phụ thuộc provider ngoài; AI có thể sai metadata nên cho user chỉnh tay.
