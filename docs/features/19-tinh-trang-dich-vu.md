# 19. Tình trạng dịch vụ hệ thống

## 1. Mục tiêu chức năng

Tình trạng dịch vụ là chức năng dành cho quản trị viên, hiển thị trong trang `Quản trị`. Mục tiêu là trả lời nhanh câu hỏi: tại thời điểm kiểm tra, các thành phần mà AI Stylist phụ thuộc có còn sẵn sàng để vận hành hay không.

Project phụ thuộc vào MongoDB, Groq, LightX, OpenWeather và SMTP. Khi một chức năng AI lỗi, nếu không có màn hình kiểm tra, người quản trị chỉ nhận được thông báo chung và phải đọc log backend hoặc kiểm tra biến môi trường thủ công. Chức năng này đưa thông tin cần thiết lên giao diện mà vẫn không làm lộ API key, mật khẩu SMTP hay chuỗi kết nối cơ sở dữ liệu.

Đây là kiểm tra sẵn sàng ở thời điểm gọi, không phải hệ thống monitoring production đầy đủ.

## 2. Phạm vi hiện tại

### 2.1. Dịch vụ được hiển thị

| Dịch vụ | Cách kiểm tra | Ý nghĩa |
| --- | --- | --- |
| Backend API | Đọc thời gian chạy của process Node.js đang trả response. | Xác nhận backend đang xử lý request quản trị. |
| MongoDB | Gọi `db.admin().ping()`. | Xác nhận kết nối database đang phản hồi thật. |
| Groq - văn bản | Dùng từng Groq key gọi `models.list()`, sau đó tìm model văn bản cấu hình. | Kiểm tra key phản hồi và model được cấp quyền. |
| Groq - phân tích ảnh | Cùng phép kiểm tra model list, nhưng đối chiếu model vision cấu hình. | Biết luồng phân tích ảnh có thể dùng model đó hay không. |
| LightX thử đồ | Kiểm tra chuỗi provider, key LightX và fallback demo. | Chỉ xác nhận cấu hình; không tạo ảnh thử để tránh tốn quota. |
| OpenWeather | Đếm số key cấu hình. | Chỉ xác nhận cấu hình, không gọi API thời tiết. |
| SMTP đặt lại mật khẩu | Kiểm tra host, tài khoản và mật khẩu SMTP có tồn tại. | Chỉ xác nhận cấu hình, không gửi email thật. |

### 2.2. Những điều chức năng không làm

- Không trả API key, SMTP password, JWT secret, MongoDB URI hoặc bất kỳ secret nào cho frontend.
- Không gửi prompt, ảnh hoặc yêu cầu tạo ảnh đến Groq/LightX chỉ để kiểm tra.
- Không gửi email kiểm tra SMTP.
- Không theo dõi lịch sử uptime, metric, alert qua email hoặc cảnh báo production.
- Không thay thế endpoint kỹ thuật công khai `GET /health`; đây là API nghiệp vụ chỉ dành cho admin.

## 3. Kiến trúc và quyền truy cập

Route quản trị được mount trong `backend/server.js` theo thứ tự `requireAuth`, `requireAdmin`, rồi mới đến `admin.routes.js`. Do đó một request đến trạng thái dịch vụ phải có JWT hợp lệ và user phải có `role = "admin"`.

```text
AdminDashboard.jsx
        |
        | GET /api/admin/service-status
        v
requireAuth -> requireAdmin -> admin.routes.js
        |
        v
admin.controller.getServiceStatus()
        |
        v
serviceStatus.service.getSystemStatus()
        |
        +-- MongoDB ping
        +-- Groq models.list() theo từng key
        +-- Đọc cấu hình LightX/OpenWeather/SMTP
```

## 4. Các file liên quan

| File | Vai trò |
| --- | --- |
| `frontend/src/pages/AdminDashboard.jsx` | Tải và hiển thị các thẻ trạng thái; cung cấp nút **Kiểm tra lại**. |
| `backend/server.js` | Bảo vệ toàn bộ `/api/admin` bằng xác thực và quyền admin. |
| `backend/src/routes/admin.routes.js` | Khai báo `GET /service-status`. |
| `backend/src/controllers/admin.controller.js` | Đọc query `refresh`, gọi service và trả JSON hoặc lỗi 500. |
| `backend/src/services/serviceStatus.service.js` | Logic kiểm tra, chuẩn hóa trạng thái và cache 45 giây. |
| `backend/src/services/groqClient.js` | Cung cấp danh sách Groq key đã chuẩn hóa từ môi trường. |
| `backend/src/services/weatherClient.js` | Cung cấp danh sách OpenWeather key đã chuẩn hóa từ môi trường. |
| `backend/src/middlewares/authMiddleware.js` | Middleware `requireAuth` và `requireAdmin`. |
| `backend/.env.example` | Danh sách tên biến môi trường có liên quan, không chứa key thật. |

## 5. API

### 5.1. Lấy trạng thái đang cache hoặc trạng thái mới

```http
GET /api/admin/service-status
Authorization: Bearer <admin-jwt>
```

Thêm query sau khi muốn bỏ cache:

```http
GET /api/admin/service-status?refresh=true
Authorization: Bearer <admin-jwt>
```

Controller chỉ coi `refresh` là bật khi giá trị của query, sau khi chuyển thành chữ thường, đúng bằng `true`.

### 5.2. Cấu trúc response

```json
{
  "checkedAt": "2026-11-25T12:00:00.000Z",
  "overall": "ready",
  "fromCache": false,
  "services": [
    {
      "id": "mongodb",
      "name": "MongoDB",
      "status": "ready",
      "detail": "Kết nối và phản hồi truy vấn ping bình thường.",
      "checkMode": "live"
    },
    {
      "id": "groq-text",
      "name": "Groq - văn bản",
      "status": "ready",
      "detail": "2/3 khóa phản hồi; model qwen/qwen3.8-27b sẵn sàng.",
      "checkMode": "live",
      "model": "qwen/qwen3.8-27b",
      "validKeyCount": 2,
      "configuredKeyCount": 3
    }
  ]
}
```

`checkedAt` là thời điểm service tạo kết quả. `fromCache` cho biết frontend đang nhận lại kết quả gần nhất hay vừa tạo một lần kiểm tra mới.

## 6. Ý nghĩa trạng thái

| Trạng thái | Ý nghĩa |
| --- | --- |
| `ready` | Dịch vụ kiểm tra trực tiếp đang phản hồi, hoặc Backend API đang chạy. |
| `configured` | Có đủ cấu hình cần thiết nhưng module không thực hiện request thật trong lần kiểm tra này. |
| `not_configured` | Chưa đủ biến môi trường hoặc provider không nằm trong chuỗi cấu hình hiện tại. |
| `degraded` | Chưa đủ cấu hình cho dịch vụ thật nhưng vẫn có fallback demo. |
| `unavailable` | Thành phần không phản hồi, thiếu key quan trọng hoặc model không có/có thể chưa được cấp quyền. |

`overall` được xác định như sau:

1. Nếu Backend API hoặc MongoDB ở trạng thái `unavailable`, toàn hệ thống là `unavailable`.
2. Nếu còn dịch vụ nào `degraded` hoặc `unavailable`, nhưng Backend và MongoDB vẫn ổn, toàn hệ thống là `degraded`.
3. Các trường hợp còn lại là `ready`.

Điều này phản ánh tính chất của project: lỗi AI/provider có thể làm giảm trải nghiệm một số chức năng, nhưng không nhất thiết làm website mất toàn bộ khả năng hoạt động vì nhiều luồng có fallback.

## 7. Chi tiết kiểm tra Groq

Groq là dịch vụ duy nhất trong danh sách được kiểm tra trực tiếp theo từng key ngoài MongoDB. Service lấy các key qua `getGroqApiKeys()`, tạo client Groq cho mỗi key với timeout 10 giây, gọi `models.list()` và chỉ giữ kết quả thành công cùng danh sách id model.

Model văn bản và model phân tích ảnh lần lượt đọc từ `GROQ_TEXT_MODEL` và `GROQ_VISION_MODEL`; nếu không cấu hình thì đều mặc định `qwen/qwen3.8-27b`. Một model được xem là sẵn sàng nếu có ít nhất một key phản hồi và danh sách model của key đó có model mong muốn.

Khi Groq lỗi, thông báo được chuẩn hóa theo các trường hợp thường gặp:

- HTTP 401 hoặc 403: key không xác thực được.
- HTTP 429: bị giới hạn tốc độ hoặc quota.
- HTTP khác: hiển thị mã HTTP.
- Không có response: không thể kết nối trong thời gian kiểm tra.

Chỉ số `validKeyCount/configuredKeyCount` giúp admin biết có bao nhiêu key đang phản hồi, nhưng không biết nội dung từng key.

## 8. Cache và thao tác trên giao diện

`serviceStatus.service.js` giữ một bản kết quả trong bộ nhớ của process backend trong 45 giây. Nếu admin mở lại dashboard trong thời gian này, backend trả kết quả cũ kèm `fromCache: true`; cách này hạn chế gọi Groq lặp lại không cần thiết.

Khi admin bấm **Kiểm tra lại**, `AdminDashboard.jsx` gửi `refresh=true`. Service bỏ qua cache, kiểm tra lại và trả `fromCache: false`. Cache này chỉ ở RAM nên sẽ mất khi backend khởi động lại; đây là hành vi phù hợp vì trạng thái phải được kiểm tra lại sau restart.

## 9. Luồng tuần tự

```plantuml
@startuml
actor Admin
participant "AdminDashboard.jsx" as FE
participant "admin.controller.js" as Controller
participant "serviceStatus.service.js" as Status
database "MongoDB" as Mongo
cloud "Groq API" as Groq

Admin -> FE: Mở trang Quản trị
FE -> Controller: GET /api/admin/service-status
Controller -> Status: getSystemStatus({ refresh: false })
alt Cache còn hiệu lực
  Status --> Controller: Kết quả cũ + fromCache=true
else Cần kiểm tra mới
  Status -> Mongo: db.admin().ping()
  Status -> Groq: models.list() theo từng key
  Status -> Status: Đọc cấu hình provider còn lại
  Status --> Controller: Kết quả mới + fromCache=false
end
Controller --> FE: overall + services
FE --> Admin: Hiển thị các thẻ trạng thái

Admin -> FE: Bấm Kiểm tra lại
FE -> Controller: GET ?refresh=true
Controller -> Status: getSystemStatus({ refresh: true })
Status -> Mongo: Ping lại
Status -> Groq: Liệt kê model lại
Status --> Controller: Kết quả mới
Controller --> FE: Trạng thái cập nhật
@enduml
```

## 10. Checklist kiểm thử thủ công

- Đăng nhập bằng tài khoản admin rồi mở `/admin`: các thẻ dịch vụ được tải.
- Đăng nhập bằng user thường rồi gọi route admin: nhận lỗi quyền `403`.
- Bấm **Kiểm tra lại**: thời điểm `checkedAt` thay đổi và `fromCache` là `false`.
- Mở lại dashboard trong dưới 45 giây mà không refresh: response có thể dùng cache.
- Tạm dùng model Groq không tồn tại trong file môi trường, restart backend rồi kiểm tra: Groq tương ứng báo `unavailable`, không làm lộ key.
- Bỏ cấu hình LightX nhưng vẫn có provider `mock`: LightX báo `degraded` thay vì khẳng định sẵn sàng.
- Kiểm tra Network response: không có tên biến secret hoặc giá trị key/password trong JSON.

## 11. Hạn chế và hướng phát triển

Chức năng hiện chưa lưu lịch sử trạng thái, chưa có biểu đồ uptime, metric thời gian phản hồi, retry nền hoặc hệ thống cảnh báo. Nếu triển khai production, có thể bổ sung structured logging, health probe độc lập, dashboard metric và cảnh báo khi Groq/MongoDB thất bại liên tục.

Tuy nhiên, trong phạm vi đồ án, thiết kế hiện tại có lợi thế là đơn giản, an toàn với secret, không gây chi phí kiểm tra không cần thiết và đủ rõ để chuẩn bị demo.
