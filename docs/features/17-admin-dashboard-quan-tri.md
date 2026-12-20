# 17. Admin Dashboard và quản trị hệ thống

## 1. Mục tiêu chức năng

Chức năng Admin Dashboard cung cấp một khu vực quản trị riêng cho tài khoản có quyền `admin`. Đây là nơi người quản trị theo dõi tình trạng tổng quan của hệ thống, quản lý người dùng, kiểm soát quyền truy cập, hỗ trợ đổi mật khẩu cho user và quản lý các nhóm danh mục metadata dùng trong tủ đồ.

Trong phạm vi project hiện tại, admin không phải là một service riêng. Toàn bộ phần quản trị vẫn nằm trong kiến trúc monolith Node.js + Express, dùng chung backend, cơ sở dữ liệu MongoDB và frontend React với user thông thường. Cách làm này phù hợp với định hướng project nhẹ, dễ demo, dễ triển khai và không bị phức tạp như microservice.

Chức năng này giải quyết các nhu cầu chính:

- Theo dõi số lượng user, trạng thái user, số món đồ, số outfit, số lịch mặc, số wishlist và lỗi provider AI.
- Quản lý user: khóa/mở khóa, nâng quyền user thành admin, hạ quyền admin thường về user.
- Bảo vệ tài khoản super admin cố định để tránh tự khóa hoặc tự hạ quyền nhầm.
- Hỗ trợ đổi mật khẩu cho user khi cần.
- Theo dõi các nhóm dữ liệu phổ biến như category, style, occasion và provider thử đồ.
- Quản lý taxonomy để chuẩn hóa các danh mục như loại đồ, phong cách, dịp mặc, nhóm màu, mùa, form dáng và họa tiết.
- Kiểm tra tình trạng sẵn sàng của Backend API, MongoDB, Groq, LightX, OpenWeather và SMTP mà không hiển thị secret.

## 2. Vai trò sử dụng

Chức năng này chỉ dành cho tài khoản có `role = "admin"`.

Project hiện có một tài khoản super admin cố định theo email:

```txt
admin_stylist@gmail.com
```

Super admin vẫn được lưu trong bảng user như các tài khoản khác, nhưng được xử lý đặc biệt ở backend:

- Không cho admin khóa chính tài khoản super admin.
- Không cho admin hạ quyền super admin thành user.
- Chỉ super admin mới được đổi mật khẩu của chính super admin.
- Admin thường có thể khóa user khác, nâng user thành admin, hạ admin thường về user và đổi mật khẩu cho user thường.

Điểm quan trọng: project hiện chỉ có hai role dữ liệu là `user` và `admin`. Khái niệm “super admin” được xác định bằng email cố định, không phải một giá trị role thứ ba trong database.

## 3. File liên quan

### Backend

| File | Vai trò |
| --- | --- |
| `backend/src/routes/admin.routes.js` | Khai báo toàn bộ API quản trị. |
| `backend/src/controllers/admin.controller.js` | Xử lý thống kê dashboard, quản lý user, audit log và taxonomy. |
| `backend/src/services/serviceStatus.service.js` | Kiểm tra runtime/configuration các dịch vụ phụ thuộc và cache kết quả 45 giây. |
| `backend/src/middlewares/authMiddleware.js` | Xác thực JWT và kiểm tra quyền admin. |
| `backend/src/models/User.js` | Lưu thông tin user, role, status, hồ sơ cá nhân và dữ liệu reset mật khẩu. |
| `backend/src/models/WardrobeItem.js` | Cung cấp dữ liệu thống kê món đồ đã upload, category, style. |
| `backend/src/models/Outfit.js` | Cung cấp dữ liệu thống kê outfit và occasion phổ biến. |
| `backend/src/models/WearLog.js` | Cung cấp dữ liệu thống kê lịch mặc. |
| `backend/src/models/WishlistItem.js` | Cung cấp dữ liệu thống kê danh sách cần mua. |
| `backend/src/models/TryOnSession.js` | Cung cấp dữ liệu thống kê lượt thử đồ và lỗi provider AI. |
| `backend/src/models/Taxonomy.js` | Lưu danh mục metadata do admin quản lý. |
| `backend/src/models/AuditLog.js` | Ghi lại thao tác quản trị quan trọng. |

### Frontend

| File | Vai trò |
| --- | --- |
| `frontend/src/pages/AdminDashboard.jsx` | Trang giao diện quản trị chính. |
| `frontend/src/App.jsx` | Định tuyến tới trang admin. |
| `frontend/src/components/Navbar.jsx` | Hiển thị mục “Quản trị” cho tài khoản admin. |
| `frontend/src/context/AuthContext.jsx` | Cung cấp thông tin user hiện tại và token. |
| `frontend/src/i18n/translations.js` | Chứa nhãn tiếng Việt/tiếng Anh cho một số phần giao diện. |

## 4. API quản trị

Tất cả API quản trị đều được bảo vệ bởi middleware xác thực và quyền admin. Các route được khai báo trong `backend/src/routes/admin.routes.js`.

| Method | Endpoint | Mục đích |
| --- | --- | --- |
| `GET` | `/api/admin/dashboard` | Lấy thống kê tổng quan hệ thống. |
| `GET` | `/api/admin/service-status` | Lấy tình trạng dịch vụ; thêm `?refresh=true` để kiểm tra lại, bỏ cache. |
| `GET` | `/api/admin/users` | Lấy danh sách user, có hỗ trợ search/filter. |
| `PUT` | `/api/admin/users/:id/status` | Cập nhật trạng thái user: `active` hoặc `locked`. |
| `PUT` | `/api/admin/users/:id/role` | Cập nhật role user: `user` hoặc `admin`. |
| `PUT` | `/api/admin/users/:id/password` | Admin hỗ trợ đặt lại mật khẩu cho user. |
| `GET` | `/api/admin/audit-logs` | Lấy 50 log quản trị gần nhất. |
| `GET` | `/api/admin/taxonomies` | Lấy danh sách taxonomy, có thể lọc theo type. |
| `POST` | `/api/admin/taxonomies` | Tạo taxonomy mới. |
| `PUT` | `/api/admin/taxonomies/:id` | Cập nhật taxonomy hoặc bật/tắt trạng thái. |

Ngoài nhóm API quản trị, `backend/server.js` còn có endpoint kỹ thuật:

| Method | Endpoint | Mục đích |
| --- | --- | --- |
| `GET` | `/health` | Health check công khai trả `{ status: "ok", service: "backend (monolithic)" }`; không phải chức năng nghiệp vụ của người dùng. |

## 4.1. Tình trạng dịch vụ

`GET /api/admin/service-status` yêu cầu JWT và role admin giống các API quản trị khác. Response gồm `checkedAt`, `overall`, `fromCache` và danh sách service có `id`, `name`, `status`, `detail`, `checkMode` cùng thông tin an toàn như model/tổng số key phản hồi.

| Nhóm | Cách kiểm tra thực tế | Ý nghĩa trạng thái |
| --- | --- | --- |
| Backend API | Runtime của Node.js | `ready` khi endpoint đang phục vụ request. |
| MongoDB | `db.admin().ping()` | `ready` khi kết nối hiện tại trả ping. |
| Groq văn bản/vision | Liệt kê model bằng từng key cấu hình | `ready` khi ít nhất một key phản hồi và có đúng model cấu hình. Không trả key. |
| LightX | Đọc chuỗi provider, key và fallback mock | `configured`, `degraded`, `unavailable` hoặc `not_configured`; không tạo ảnh thử. |
| OpenWeather/SMTP | Kiểm tra biến môi trường cần thiết | Chỉ xác nhận cấu hình, không gọi thời tiết/gửi mail. |

Kết quả được cache 45 giây để tránh gọi Groq lặp lại khi admin vừa chuyển tab. Nút **Kiểm tra lại** ở frontend gửi `refresh=true` để bỏ cache có chủ đích.

## 5. Dashboard thống kê hệ thống

Endpoint `GET /api/admin/dashboard` gom dữ liệu từ nhiều collection khác nhau để tạo một bức tranh tổng quan cho admin.

Các nhóm số liệu chính:

- `totalUsers`: tổng số user.
- `activeUsers`: số user đang hoạt động.
- `lockedUsers`: số user bị khóa.
- `adminUsers`: số user có role admin.
- `wardrobeItems`: số món đồ đã upload.
- `aiAnalyzedItems`: số món đồ có `metadata_source` thuộc nhóm `imported` hoặc `ai`.
- `outfits`: số outfit đã tạo.
- `favoriteOutfits`: số outfit đã đánh dấu yêu thích.
- `wearLogs`: số bản ghi lịch mặc.
- `wishlistOpen`: số món đang nằm trong danh sách cần mua.
- `tryOnSessions`: số phiên thử đồ.
- `providerErrors`: số lỗi AI/provider thử đồ, loại trừ provider demo `mock` và `chain:mock`.

Ngoài số liệu tổng, dashboard còn trả về các thống kê nhóm:

- `topCategories`: category phổ biến nhất trong tủ đồ.
- `topStyles`: style phổ biến nhất trong tủ đồ.
- `topOccasions`: occasion phổ biến nhất trong outfit.
- `topTryOnProviders`: provider thử đồ được dùng nhiều.
- `recentUsers`: 5 user mới nhất.

Thiết kế này giúp admin không chỉ thấy số lượng user, mà còn thấy hệ thống đang được dùng theo hướng nào: user upload loại đồ gì nhiều, tạo outfit cho dịp nào nhiều, provider AI nào hay lỗi.

## 6. Quản lý user

Trang admin cho phép lọc user theo:

- Tên hoặc email.
- Role: tất cả, user, admin.
- Trạng thái: tất cả, active, locked.

Mỗi dòng user hiển thị:

- Tên.
- Email.
- Role.
- Trạng thái.
- Ngày tạo.
- Các nút thao tác.

Các thao tác chính:

- Khóa hoặc mở khóa tài khoản.
- Nâng user thành admin.
- Hạ admin thường về user.
- Đổi mật khẩu user.

Backend có các ràng buộc an toàn:

- Admin không được tự khóa chính mình.
- Admin không được khóa super admin.
- Admin không được tự hạ quyền chính mình.
- Admin không được đổi role của super admin.
- Chỉ super admin mới được đổi mật khẩu của super admin.
- Mật khẩu mới phải dài ít nhất 6 ký tự.

Khi admin đổi mật khẩu, backend hash mật khẩu bằng `bcrypt` với salt round `10`, đồng thời xóa token reset mật khẩu cũ nếu có.

## 7. Audit log

Model `AuditLog` lưu lại những thao tác quản trị quan trọng.

Các trường chính:

| Trường | Ý nghĩa |
| --- | --- |
| `actorId` | ID của admin thực hiện thao tác. |
| `actorRole` | Role của người thực hiện, mặc định là `admin`. |
| `action` | Tên hành động, ví dụ `update_user_status`. |
| `targetType` | Loại đối tượng bị tác động, ví dụ `user`, `taxonomy`. |
| `targetId` | ID đối tượng bị tác động. |
| `metadata` | Dữ liệu bổ sung như trạng thái cũ/mới. |
| `createdAt` | Thời điểm ghi log. |

Các action hiện được ghi log:

- `update_user_status`
- `update_user_role`
- `reset_user_password`
- `create_taxonomy`
- `update_taxonomy`

Audit log giúp project có dấu vết quản trị rõ ràng, phù hợp khi trình bày đồ án vì hệ thống không chỉ có CRUD đơn giản mà có kiểm soát thao tác.

## 8. Luồng tải dashboard

```plantuml
@startuml
actor Admin
participant "AdminDashboard.jsx" as FE
participant "admin.routes.js" as Route
participant "admin.controller.js" as Controller
database "MongoDB" as DB

Admin -> FE: Mở trang /admin
FE -> FE: Kiểm tra user.role === "admin"
FE -> Route: GET /api/admin/dashboard\nAuthorization: Bearer token
Route -> Route: verifyToken + requireAdmin
Route -> Controller: getDashboard(req, res)
Controller -> DB: Đếm User, WardrobeItem, Outfit,\nWearLog, WishlistItem, TryOnSession
Controller -> DB: Aggregate category/style/occasion/provider
DB --> Controller: Dữ liệu thống kê
Controller --> Route: summary + top lists + recent users
Route --> FE: JSON dashboard
FE --> Admin: Hiển thị các thẻ số liệu và bảng thống kê
@enduml
```

## 9. Luồng khóa user

```plantuml
@startuml
actor Admin
participant "AdminDashboard.jsx" as FE
participant "admin.controller.js" as Controller
database "User" as UserDB
database "AuditLog" as LogDB

Admin -> FE: Bấm Khóa user
FE -> Controller: PUT /api/admin/users/:id/status\n{ status: "locked" }
Controller -> UserDB: Tìm user theo id
Controller -> Controller: Kiểm tra không tự khóa\nvà không khóa super admin
Controller -> UserDB: Cập nhật status = locked
Controller -> LogDB: Ghi update_user_status
Controller --> FE: User đã cập nhật
FE --> Admin: Cập nhật trạng thái trên bảng
@enduml
```

## 10. Luồng đổi mật khẩu user

```plantuml
@startuml
actor Admin
participant "AdminDashboard.jsx" as FE
participant "admin.controller.js" as Controller
participant "bcrypt" as Bcrypt
database "User" as UserDB
database "AuditLog" as LogDB

Admin -> FE: Bấm Đổi mật khẩu
FE -> FE: Nhập mật khẩu mới bằng prompt
FE -> Controller: PUT /api/admin/users/:id/password\n{ newPassword }
Controller -> Controller: Kiểm tra độ dài >= 6
Controller -> UserDB: Tìm user
Controller -> Controller: Kiểm tra quyền đổi mật khẩu super admin
Controller -> Bcrypt: hash(newPassword, 10)
Bcrypt --> Controller: passwordHash
Controller -> UserDB: Lưu passwordHash\nxóa reset token cũ
Controller -> LogDB: Ghi reset_user_password
Controller --> FE: success = true
FE --> Admin: Thông báo đã đổi mật khẩu
@enduml
```

## 11. Thiết kế giao diện

Trang `AdminDashboard.jsx` được chia thành các vùng chính:

1. Header quản trị: tên trang, mô tả và nút làm mới.
2. Các thẻ thống kê tổng quan.
3. Khu vực Tình trạng dịch vụ với card trạng thái, model và chi tiết kiểm tra an toàn.
4. Các cụm top list: category, style, occasion, provider.
5. Bảng quản lý user.
6. Khu vực quản lý danh mục metadata.

Giao diện được đặt trong layout chung của app, vẫn dùng sidebar, nền theo thời tiết và style thị giác thống nhất với các trang khác. Cách thiết kế này giúp admin không bị tách khỏi trải nghiệm sản phẩm nhưng vẫn có khu vực nghiệp vụ riêng.

## 12. Ràng buộc bảo mật

Các điểm bảo mật đã có:

- API admin yêu cầu JWT hợp lệ.
- API admin yêu cầu `req.user.role === "admin"`.
- Super admin được bảo vệ bằng email cố định.
- Không cho admin tự khóa hoặc tự hạ quyền.
- Mật khẩu được hash bằng bcrypt.
- Thao tác quan trọng được ghi audit log.

Các điểm có thể nâng cấp sau:

- Thay prompt đổi mật khẩu bằng modal có xác nhận rõ ràng hơn.
- Phân quyền chi tiết hơn nếu sau này có nhiều loại admin.
- Hiển thị audit log trực tiếp trên dashboard.
- Thêm phân trang user nếu số lượng user lớn.
- Tách trang quản lý taxonomy thành một route riêng nếu dữ liệu danh mục tăng nhiều.

## 13. Checklist kiểm thử

Khi test chức năng admin, nên kiểm tra các trường hợp sau:

- User thường truy cập `/admin` phải bị chuyển về dashboard.
- Admin truy cập `/admin` thấy thống kê hệ thống.
- Admin thấy trạng thái Backend và MongoDB; dùng **Kiểm tra lại** để nhận timestamp mới.
- Groq lỗi/quota hoặc model không khả dụng phải hiển thị `unavailable`/`degraded` có lý do nhưng không lộ API key.
- Search user theo tên hoặc email hoạt động đúng.
- Lọc theo role và trạng thái hoạt động đúng.
- Khóa user thường thành công.
- Không thể khóa super admin.
- Không thể admin tự khóa chính mình.
- Nâng user thường thành admin thành công.
- Không thể hạ quyền super admin.
- Đổi mật khẩu user thường thành công.
- Mật khẩu mới đăng nhập được.
- Tạo taxonomy mới thành công.
- Tạo taxonomy trùng `type + code` bị báo lỗi.
- Bật/tắt taxonomy cập nhật lại trạng thái trên giao diện.
