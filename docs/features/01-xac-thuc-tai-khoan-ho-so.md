# Nhóm chức năng 1: Xác thực, tài khoản và hồ sơ người dùng

## 1. Mục tiêu chức năng

Nhóm chức năng này chịu trách nhiệm quản lý toàn bộ vòng đời tài khoản người dùng trong AI Stylist: đăng ký, đăng nhập, duy trì phiên đăng nhập, phân quyền user/admin, hoàn thiện thông tin ban đầu, cập nhật hồ sơ cá nhân, hồ sơ phong cách, hồ sơ vóc dáng và đổi hoặc khôi phục mật khẩu.

Trong sản phẩm hiện tại, hồ sơ người dùng không chỉ dùng để hiển thị thông tin cá nhân. Dữ liệu này còn là đầu vào quan trọng cho các chức năng thông minh khác:

- Gợi ý outfit theo giới tính, năm sinh, phong cách và form mặc yêu thích.
- Gợi ý phong thủy dựa trên năm sinh và ngày được chọn.
- Thử đồ AI có thêm ngữ cảnh chiều cao, cân nặng, form yêu thích.
- Báo cáo cá nhân, insight, lịch mặc và dọn tủ.
- Phân quyền trang quản trị cho tài khoản admin.

Thiết kế hiện tại đi theo hướng monolith Node.js Express: backend quản lý xác thực và dữ liệu hồ sơ, frontend lưu JWT ở `localStorage`, mọi route nghiệp vụ riêng tư đều đi qua middleware `requireAuth`.

## 2. Phạm vi hiện tại

### 2.1. Đã có trong project

- Đăng ký tài khoản bằng email, tên hiển thị và mật khẩu.
- Đăng ký local hiện chỉ kiểm tra định dạng email bằng regex và kiểm tra email chưa trùng trong database; chưa gửi email xác minh bắt buộc sau đăng ký.
- Đăng nhập bằng email và mật khẩu.
- Đăng nhập bằng Google thông qua Google Identity Services ở frontend và `google-auth-library` ở backend.
- Nếu người dùng Google login bằng email đã tồn tại trong hệ thống, backend liên kết thêm `googleId`/`avatarUrl` vào user đó thay vì tạo tài khoản trùng.
- Sinh JWT sau khi đăng ký hoặc đăng nhập thành công.
- Lấy thông tin phiên hiện tại qua `/api/auth/me`.
- Bảo vệ route backend bằng `requireAuth`.
- Bảo vệ trang frontend ở từng page bằng `useAuth()` và `Navigate`.
- Phân quyền admin qua `role`.
- Khóa tài khoản user bằng `status = locked`.
- Onboarding lần đầu: giới tính, năm sinh.
- Cập nhật thông tin cá nhân: tên, giới tính, năm sinh, ngày sinh, ngôn ngữ.
- Cập nhật hồ sơ phong cách: style thích/tránh, màu thích/tránh, form thích, dịp thường mặc, mức nổi bật, ghi chú.
- Cập nhật hồ sơ vóc dáng: chiều cao, cân nặng, dáng người, form yêu thích, ghi chú thoải mái.
- Đổi mật khẩu khi đang đăng nhập.
- Quên mật khẩu bằng mã OTP gửi email qua SMTP.
- Rate limiting cơ bản cho đăng nhập, đăng ký và quên mật khẩu.

### 2.2. Chưa làm hoặc chưa phải trọng tâm

- Chưa có xác thực Facebook hoặc đăng nhập mạng xã hội khác ngoài Google.
- Chưa có refresh token riêng; phiên hiện tại dùng JWT access token.
- Chưa có xác minh email bắt buộc trước khi đăng nhập.
- Vì chưa bắt buộc xác minh email, tài khoản local có thể được tạo bằng email đúng định dạng nhưng không nhận được thư thật. Tài khoản đó vẫn đăng nhập được bằng mật khẩu, nhưng không thể tự lấy lại mật khẩu nếu không truy cập được hộp thư.
- Chưa có upload avatar riêng cho user.
- Chưa có quản lý nhiều thiết bị đăng nhập.
- Chưa có nhật ký bảo mật chi tiết cho từng lần đổi mật khẩu hoặc đăng nhập sai.

## 3. Thiết kế tổng thể

Luồng xác thực được chia thành ba lớp:

1. **Frontend**
   - Trang đăng nhập/đăng ký/quên mật khẩu nằm ở `frontend/src/pages/Login.jsx`.
   - Trạng thái đăng nhập toàn cục nằm trong `frontend/src/context/AuthContext.jsx`.
   - Các trang riêng tư tự kiểm tra `user`, `authLoading`, `onboardingCompleted` bằng `useAuth()` rồi điều hướng bằng `Navigate` khi cần.

2. **Backend API**
   - Các endpoint xác thực được khai báo trong `backend/src/routes/auth.routes.js`.
   - Các endpoint hồ sơ chi tiết được khai báo trong `backend/src/routes/profile.routes.js`.
   - Logic nghiệp vụ nằm trong `auth.controller.js` và `profile.controller.js`.
   - Middleware `requireAuth` đọc JWT, kiểm tra user tồn tại và tài khoản chưa bị khóa.

3. **Database**
   - `User`: thông tin tài khoản, phân quyền, trạng thái, mật khẩu, reset token.
   - `StyleProfile`: hồ sơ phong cách.
   - `BodyProfile`: hồ sơ vóc dáng.

Thiết kế này giúp phần tài khoản đủ gọn cho web monolith nhưng vẫn có dữ liệu hồ sơ đủ sâu để các module AI sử dụng.

## 4. File liên quan

| Khu vực | File | Vai trò |
|---|---|---|
| Backend entry | `backend/server.js` | Gắn route `/api/auth`, `/api/profile`, áp dụng middleware bảo vệ route. |
| Auth route | `backend/src/routes/auth.routes.js` | Khai báo endpoint đăng ký, đăng nhập, onboarding, đổi mật khẩu, quên mật khẩu. |
| Profile route | `backend/src/routes/profile.routes.js` | Khai báo endpoint lấy/cập nhật style profile và body profile. |
| Auth controller | `backend/src/controllers/auth.controller.js` | Xử lý đăng ký, đăng nhập, JWT, onboarding, update profile, đổi/quên/reset mật khẩu. |
| Google OAuth library | `google-auth-library` | Backend dùng `OAuth2Client.verifyIdToken` để xác minh credential từ Google trước khi tạo JWT nội bộ. |
| Profile controller | `backend/src/controllers/profile.controller.js` | Xử lý hồ sơ phong cách và vóc dáng. |
| Auth middleware | `backend/src/middlewares/authMiddleware.js` | Kiểm tra JWT, user tồn tại, user active, phân quyền admin. |
| Rate limiter | `backend/src/middlewares/rateLimiters.js` | Giới hạn tần suất đăng nhập, đăng ký, reset mật khẩu. |
| Mail service | `backend/src/services/mail.service.js` | Gửi OTP quên mật khẩu qua SMTP, fallback dev log nếu thiếu SMTP. |
| User model | `backend/src/models/User.js` | Schema tài khoản. |
| Style model | `backend/src/models/StyleProfile.js` | Schema hồ sơ phong cách. |
| Body model | `backend/src/models/BodyProfile.js` | Schema hồ sơ vóc dáng. |
| Frontend auth state | `frontend/src/context/AuthContext.jsx` | Lưu token/user, refresh `/api/auth/me`, logout. |
| Login UI | `frontend/src/pages/Login.jsx` | UI đăng nhập, đăng ký, quên mật khẩu, nhập mã reset. |
| Onboarding UI | `frontend/src/pages/Onboarding.jsx` | UI nhập thông tin ban đầu sau đăng ký. |
| Profile UI | `frontend/src/pages/Profile.jsx` | UI chỉnh thông tin cá nhân, phong cách, vóc dáng, bảo mật. |
| Layout bảo vệ | `frontend/src/App.jsx` | Chứa `AppShell`, sidebar, thông tin user, logout và danh sách route chính. |
| Gọi API frontend | `frontend/src/context/AuthContext.jsx`, `frontend/src/pages/Login.jsx`, `frontend/src/pages/Profile.jsx` | Các phần auth/profile hiện gọi backend trực tiếp bằng `axios`. |

## 5. Mô hình dữ liệu

### 5.1. Collection `users`

Model: `backend/src/models/User.js`

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `name` | String | Tên hiển thị, bắt buộc, dài 2-80 ký tự. |
| `email` | String | Email đăng nhập, bắt buộc, unique, lowercase. |
| `password` | String | Mật khẩu đã hash bằng bcrypt. |
| `authProvider` | String | Nguồn đăng nhập chính, hiện hỗ trợ `local` và `google`. |
| `googleId` | String | ID tài khoản Google đã xác minh, unique sparse để tránh trùng user Google. |
| `avatarUrl` | String | Ảnh đại diện lấy từ Google nếu user đăng nhập bằng Google. |
| `gender` | String | Giới tính. Project hiện chấp nhận `Nam`, `Nữ`, `Khác`, cùng alias không dấu `Nu`, `Khac`. |
| `birthYear` | Number | Năm sinh, dùng cho onboarding và phong thủy. |
| `birthDate` | Date | Ngày sinh chi tiết nếu user cập nhật. |
| `role` | String | `user` hoặc `admin`. |
| `status` | String | `active` hoặc `locked`. User bị khóa không thể dùng API riêng tư. |
| `language` | String | `vi` hoặc `en`, hiện UI chính đang ưu tiên tiếng Việt. |
| `lastLoginAt` | Date | Thời điểm đăng nhập gần nhất. |
| `onboardingCompleted` | Boolean | Đã hoàn tất onboarding hay chưa. |
| `resetPasswordToken` | String | Hash SHA-256 của OTP reset mật khẩu. Không lưu OTP thô. |
| `resetPasswordExpires` | Date | Hạn dùng OTP reset mật khẩu. |
| `createdAt` | Date | Ngày tạo tài khoản. |
| `updatedAt` | Date | Ngày cập nhật gần nhất. |

Ghi chú quan trọng: project không lưu mật khẩu dạng plain text. Khi đăng ký, backend hash mật khẩu bằng bcrypt. Khi reset mật khẩu, backend lưu hash của mã OTP thay vì lưu mã OTP gốc.

### 5.2. Collection `styleprofiles`

Model: `backend/src/models/StyleProfile.js`

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `userId` | String | ID user, unique. Mỗi user có tối đa một style profile. |
| `preferredStyles` | String[] | Phong cách yêu thích. |
| `avoidStyles` | String[] | Phong cách muốn tránh. |
| `preferredColors` | String[] | Nhóm màu yêu thích. |
| `avoidColors` | String[] | Nhóm màu muốn tránh. |
| `preferredFits` | String[] | Form đồ yêu thích. |
| `boldnessLevel` | String | `low`, `medium`, `high`. Mức nổi bật mong muốn. |
| `commonOccasions` | String[] | Dịp thường mặc. |
| `notes` | String | Ghi chú phong cách, tối đa 1000 ký tự. |
| `createdAt` | Date | Ngày tạo. |
| `updatedAt` | Date | Ngày cập nhật. |

### 5.3. Collection `bodyprofiles`

Model: `backend/src/models/BodyProfile.js`

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `userId` | String | ID user, unique. Mỗi user có tối đa một body profile. |
| `heightCm` | Number | Chiều cao, giới hạn 80-240 cm. |
| `weightKg` | Number | Cân nặng, giới hạn 20-250 kg. |
| `bodyShape` | String | Mô tả dáng người. |
| `fitPreference` | String | `slim`, `regular`, `relaxed`, `oversized`. |
| `comfortNotes` | String | Ghi chú thoải mái, tối đa 1000 ký tự. |
| `createdAt` | Date | Ngày tạo. |
| `updatedAt` | Date | Ngày cập nhật. |

## 6. API liên quan

### 6.1. Auth API

Base path: `/api/auth`

| Method | Endpoint | Auth | Mục đích |
|---|---|---|---|
| `POST` | `/register` | Không | Đăng ký tài khoản mới. |
| `POST` | `/login` | Không | Đăng nhập, trả JWT và user public. |
| `POST` | `/google` | Không | Đăng nhập bằng Google credential, sau đó trả JWT nội bộ giống đăng nhập thường. |
| `GET` | `/me` | Có | Lấy thông tin user hiện tại từ token. |
| `POST` | `/onboarding` | Có | Hoàn tất thông tin ban đầu. |
| `PUT` | `/profile` | Có | Cập nhật thông tin cá nhân cơ bản. |
| `PUT` | `/change-password` | Có | Đổi mật khẩu khi biết mật khẩu hiện tại. |
| `POST` | `/forgot-password` | Không | Gửi OTP reset mật khẩu qua email nếu email tồn tại. |
| `POST` | `/reset-password` | Không | Xác minh OTP và đặt mật khẩu mới. |

### 6.2. Profile API

Base path: `/api/profile`

Các route này được gắn sau `requireAuth` trong `server.js`.

| Method | Endpoint | Mục đích |
|---|---|---|
| `GET` | `/` | Lấy style profile và body profile. Nếu chưa có, backend trả cấu trúc mặc định. |
| `PUT` | `/style` | Cập nhật hoặc tạo mới hồ sơ phong cách. |
| `PUT` | `/body` | Cập nhật hoặc tạo mới hồ sơ vóc dáng. |

## 7. Luồng nghiệp vụ chính

### 7.1. Đăng ký tài khoản

1. User mở trang `/login`, chọn tab đăng ký.
2. Frontend gửi `name`, `email`, `password` đến `POST /api/auth/register`.
3. Backend kiểm tra:
   - Tên hợp lệ.
   - Email đúng định dạng.
   - Mật khẩu tối thiểu 6 ký tự.
   - Email chưa tồn tại.
4. Backend hash mật khẩu bằng bcrypt.
5. Backend tạo user:
   - User đầu tiên trong hệ thống hoặc email bằng `ADMIN_EMAIL` có thể được gán `role = admin`.
   - Các user còn lại có `role = user`.
6. Backend sinh JWT.
7. Frontend lưu token và user vào `localStorage`.
8. Nếu user chưa onboarding, frontend chuyển đến trang onboarding.

```plantuml
@startuml
actor "Người dùng" as User
participant "Login.jsx" as FE
participant "POST /api/auth/register" as API
participant "auth.controller.register" as Controller
database "MongoDB users" as DB

User -> FE: Nhập tên, email, mật khẩu
FE -> API: POST /register
API -> Controller: Chuyển request
Controller -> DB: Kiểm tra email đã tồn tại?
DB --> Controller: Chưa tồn tại
Controller -> Controller: Validate dữ liệu + bcrypt hash mật khẩu
Controller -> DB: Tạo User mới
DB --> Controller: User đã tạo
Controller -> Controller: Sinh JWT
Controller --> FE: token + user public
FE -> FE: Lưu localStorage
FE --> User: Chuyển sang onboarding hoặc dashboard
@enduml
```

### 7.2. Đăng nhập

1. User nhập email và mật khẩu.
2. Frontend gọi `POST /api/auth/login`.
3. Backend tìm user theo email.
4. Backend từ chối nếu user không tồn tại, sai mật khẩu hoặc `status = locked`.
5. Backend cập nhật `lastLoginAt`.
6. Backend trả JWT và user public.
7. Frontend lưu phiên đăng nhập.

```plantuml
@startuml
actor "Người dùng" as User
participant "Login.jsx" as FE
participant "POST /api/auth/login" as API
participant "auth.controller.login" as Controller
database "MongoDB users" as DB

User -> FE: Nhập email và mật khẩu
FE -> API: POST /login
API -> Controller: Xử lý đăng nhập
Controller -> DB: Tìm user theo email
DB --> Controller: User
Controller -> Controller: Kiểm tra trạng thái active
Controller -> Controller: bcrypt.compare()
Controller -> DB: Cập nhật lastLoginAt
Controller --> FE: token + user public
FE -> FE: Lưu token/user
FE --> User: Vào dashboard
@enduml
```

### 7.3. Đăng nhập bằng Google

Luồng Google login hiện tại vẫn kết thúc bằng JWT nội bộ của hệ thống, không thay thế toàn bộ auth hiện có bằng Firebase hoặc session bên ngoài.

1. Frontend `Login.jsx` đọc `VITE_GOOGLE_CLIENT_ID`.
2. Nếu có client id, frontend tải script `https://accounts.google.com/gsi/client`.
3. Google Identity Services render nút đăng nhập Google trong khu `Đăng nhập nhanh`.
4. Khi người dùng chọn tài khoản Google, frontend nhận `credential`.
5. Frontend gửi `credential` đến `POST /api/auth/google`.
6. Backend dùng `OAuth2Client.verifyIdToken` từ `google-auth-library` để xác minh token với `GOOGLE_CLIENT_ID`.
7. Backend kiểm tra email hợp lệ và email đã được Google xác minh.
8. Nếu email đã tồn tại trong MongoDB, backend liên kết thêm `googleId` và cập nhật `avatarUrl` nếu cần.
9. Nếu email chưa tồn tại, backend tạo user mới với `authProvider = google`, `googleId`, `avatarUrl` và một mật khẩu ngẫu nhiên đã hash để giữ tương thích schema.
10. Backend kiểm tra trạng thái khóa tài khoản, cập nhật `lastLoginAt`, sinh JWT và trả user public cho frontend.
11. Frontend gọi `login(res.data.user, res.data.token)` trong `AuthContext` và chuyển về dashboard.

Các biến môi trường liên quan:

```env
GOOGLE_CLIENT_ID=google-oauth-client-id
VITE_GOOGLE_CLIENT_ID=google-oauth-client-id
```

`GOOGLE_CLIENT_ID` nằm ở backend để xác minh token. `VITE_GOOGLE_CLIENT_ID` nằm ở frontend để render nút Google. Hai giá trị này phải cùng là OAuth Client ID được tạo trong Google Cloud Console.

Chi tiết UI hiện tại trong `Login.jsx`:

- Nút Google chỉ hiển thị ở mode `login` và `register`.
- Nút chính thức của Google được render bằng `window.google.accounts.id.renderButton`.
- Cấu hình giao diện nút đang dùng `theme: 'filled_blue'`, `size: 'large'`, `shape: 'pill'`, `logo_alignment: 'left'`.
- Nút được đặt trong wrapper có nhãn `Đăng nhập nhanh` để tách rõ khỏi form email/mật khẩu.
- CSS `.google-oauth-slot` trong `frontend/src/index.css` căn giữa iframe của Google và thêm shadow nhẹ.
- Nếu thiếu `VITE_GOOGLE_CLIENT_ID`, frontend không tải Google button mà hiển thị nút fallback `Tiếp tục với Google`; khi bấm sẽ báo thiếu cấu hình `VITE_GOOGLE_CLIENT_ID` và `GOOGLE_CLIENT_ID`.

```plantuml
@startuml
actor "Người dùng" as User
participant "Login.jsx" as FE
participant "Google Identity Services" as Google
participant "POST /api/auth/google" as API
participant "auth.controller.loginWithGoogle" as Controller
database "MongoDB users" as DB

User -> FE: Bấm Tiếp tục với Google
FE -> Google: Mở luồng chọn tài khoản
Google --> FE: credential
FE -> API: POST /google { credential }
API -> Controller: Chuyển request
Controller -> Google: verifyIdToken(credential, GOOGLE_CLIENT_ID)
Google --> Controller: payload email, sub, name, picture
Controller -> DB: Tìm user theo email
alt User đã tồn tại
  Controller -> DB: Cập nhật googleId/avatarUrl nếu thiếu
else User chưa tồn tại
  Controller -> DB: Tạo user authProvider=google
end
Controller -> Controller: Kiểm tra locked + sinh JWT
Controller --> FE: token + user public
FE -> FE: Lưu localStorage
FE --> User: Chuyển sang dashboard
@enduml
```

### 7.4. Duy trì phiên đăng nhập

1. Khi app mở lại, `AuthContext` đọc token trong `localStorage`.
2. Frontend gọi `/api/auth/me`.
3. `requireAuth` xác minh JWT và tìm user.
4. Nếu user hợp lệ và active, frontend giữ phiên.
5. Nếu token sai hoặc user bị khóa, frontend logout và chuyển về login.

```plantuml
@startuml
participant "AuthContext.jsx" as FE
participant "GET /api/auth/me" as API
participant "requireAuth" as Middleware
database "MongoDB users" as DB

FE -> API: GET /me với Bearer token
API -> Middleware: Kiểm tra Authorization header
Middleware -> Middleware: jwt.verify(token)
Middleware -> DB: Tìm user theo id trong token
DB --> Middleware: User active
Middleware --> API: req.user
API --> FE: user public
FE -> FE: Giữ trạng thái đăng nhập
@enduml
```

### 7.5. Onboarding

Onboarding giúp hệ thống có dữ liệu tối thiểu để gợi ý outfit cá nhân hóa hơn.

1. User đăng ký xong nhưng `onboardingCompleted = false`.
2. Frontend chuyển sang `/onboarding`.
3. User nhập giới tính và năm sinh.
4. Frontend gọi `POST /api/auth/onboarding`.
5. Backend validate năm sinh và giới tính.
6. Backend cập nhật user và đặt `onboardingCompleted = true`.

### 7.6. Cập nhật hồ sơ cá nhân

Trang `Profile.jsx` gồm các tab chính:

- Cá nhân: tên hiển thị, email, giới tính, năm sinh.
- Phong cách: style, màu, dịp, mức nổi bật, ghi chú.
- Vóc dáng: chiều cao, cân nặng, dáng người, form thích, ghi chú thoải mái.
- Bảo mật: đổi mật khẩu.

Frontend gọi nhiều API khác nhau:

- Thông tin cá nhân: `PUT /api/auth/profile`.
- Hồ sơ phong cách: `PUT /api/profile/style`.
- Hồ sơ vóc dáng: `PUT /api/profile/body`.
- Đổi mật khẩu: `PUT /api/auth/change-password`.

```plantuml
@startuml
actor "Người dùng" as User
participant "Profile.jsx" as FE
participant "Auth/Profile API" as API
participant "auth/profile controller" as Controller
database "MongoDB" as DB

User -> FE: Sửa thông tin hồ sơ
FE -> API: PUT /api/auth/profile hoặc /api/profile/style hoặc /api/profile/body
API -> Controller: Request đã qua requireAuth
Controller -> Controller: Validate dữ liệu
Controller -> DB: Update User/StyleProfile/BodyProfile
DB --> Controller: Bản ghi đã cập nhật
Controller --> FE: profile mới
FE --> User: Hiển thị thông tin đã lưu
@enduml
```

### 7.7. Quên mật khẩu bằng email OTP

Luồng này được thiết kế để người dùng tự lấy lại mật khẩu bằng email thật.

1. User chọn tab quên mật khẩu.
2. Frontend gửi email đến `POST /api/auth/forgot-password`.
3. Backend luôn trả thông báo chung, kể cả email không tồn tại. Cách này tránh lộ email nào đã đăng ký.
4. Nếu email tồn tại:
   - Backend sinh OTP 6 chữ số.
   - Hash OTP bằng SHA-256.
   - Lưu hash vào `resetPasswordToken`.
   - Đặt hạn dùng `resetPasswordExpires`.
   - Gửi OTP qua SMTP bằng `mail.service.js`.
5. User nhập email, OTP và mật khẩu mới.
6. Frontend gọi `POST /api/auth/reset-password`.
7. Backend hash OTP user nhập, tìm user có token khớp và chưa hết hạn.
8. Backend hash mật khẩu mới bằng bcrypt, xóa token reset.

```plantuml
@startuml
actor "Người dùng" as User
participant "Login.jsx" as FE
participant "Auth API" as API
participant "auth.controller" as Controller
participant "mail.service" as Mail
database "MongoDB users" as DB

User -> FE: Nhập email quên mật khẩu
FE -> API: POST /forgot-password
API -> Controller: Xử lý yêu cầu
Controller -> DB: Tìm user theo email
alt Email tồn tại
  Controller -> Controller: Sinh OTP + hash SHA-256
  Controller -> DB: Lưu resetPasswordToken + expires
  Controller -> Mail: Gửi OTP qua SMTP
end
Controller --> FE: Thông báo chung

User -> FE: Nhập email, OTP, mật khẩu mới
FE -> API: POST /reset-password
API -> Controller: Xử lý reset
Controller -> Controller: Hash OTP nhập vào
Controller -> DB: Tìm user có token khớp và chưa hết hạn
DB --> Controller: User hợp lệ
Controller -> Controller: bcrypt hash mật khẩu mới
Controller -> DB: Cập nhật password, xóa reset token
Controller --> FE: Reset thành công
@enduml
```

### 7.8. Quan hệ giữa đăng nhập local và Google

Hệ thống hiện có hai cách đăng nhập chính:

- Local email/password: phù hợp với mọi địa chỉ email đúng định dạng, kể cả email không thuộc Google như Outlook, Yahoo, email trường học hoặc email công ty.
- Google login: chỉ dùng được khi người dùng có tài khoản Google và `GOOGLE_CLIENT_ID`/`VITE_GOOGLE_CLIENT_ID` đã được cấu hình đúng.

Email là khóa định danh chính để tránh trùng tài khoản. Nếu người dùng đã đăng ký local bằng `devdung@gmail.com`, sau đó đăng nhập Google bằng cùng email đó, backend tìm user theo email và gắn thêm `googleId` nếu chưa có. User vẫn là cùng một tài khoản, không bị tách thành hai tủ đồ khác nhau.

Với email local không phải Gmail, cách email/password vẫn hiệu quả. Người dùng có thể đăng ký, đăng nhập và reset mật khẩu qua OTP miễn là địa chỉ email thật và SMTP gửi được thư. Nếu email chỉ đúng định dạng nhưng không tồn tại hoặc người dùng không truy cập được hộp thư, đăng nhập vẫn được khi còn nhớ mật khẩu, nhưng luồng quên mật khẩu sẽ không giúp lấy lại được.

Gợi ý tối ưu sản phẩm:

- Tiếp tục giữ cả hai lựa chọn đăng nhập. Google giúp vào nhanh, local giúp hỗ trợ email không thuộc Google.
- Thêm xác minh email sau đăng ký local trước khi coi tài khoản là đáng tin cậy. Có thể vẫn cho dùng app, nhưng hiển thị trạng thái `emailVerified = false` và nhắc xác minh.
- Với tài khoản tạo bằng Google, đặt `emailVerified = true` ngay vì Google đã xác minh email trong `payload.email_verified`.
- Ở màn hình đăng ký local, ghi rõ nên dùng email thật để có thể nhận mã khôi phục mật khẩu.
- Khi user local trùng email với Google login, tiếp tục liên kết vào cùng user như hiện tại để tránh mất dữ liệu tủ đồ.

## 8. Bảo mật và kiểm soát truy cập

### 8.1. JWT

Backend dùng JWT để xác định phiên đăng nhập. Frontend gửi token trong header:

```http
Authorization: Bearer <token>
```

Middleware `requireAuth` kiểm tra:

- Header có token hay không.
- Token có hợp lệ theo `JWT_SECRET` hay không.
- User trong token còn tồn tại hay không.
- User có bị khóa hay không.

### 8.2. Bcrypt

Mật khẩu được hash bằng bcrypt trước khi lưu database. Đổi mật khẩu và reset mật khẩu đều tạo hash mới.

### 8.3. OTP reset mật khẩu

Project không lưu OTP thô trong database. OTP được hash SHA-256 trước khi lưu. Nếu database bị xem trực tiếp, mã reset vẫn không hiện dạng dễ đọc.

### 8.4. Rate limiting

Các route nhạy cảm được giới hạn tần suất:

- Tất cả auth route có limiter chung.
- Đăng nhập có limiter riêng.
- Đăng ký có limiter riêng.
- Quên/reset mật khẩu có limiter riêng.

Mục tiêu là giảm spam đăng ký, brute force đăng nhập và spam gửi email reset.

### 8.5. Phân quyền admin

`requireAdmin` chỉ cho phép user có `role = admin` truy cập route quản trị. Admin hiện tại vẫn là tài khoản trong collection `users`; khác biệt nằm ở quyền truy cập và thao tác trong dashboard admin.

## 9. Cách frontend sử dụng dữ liệu hồ sơ

Sau khi đăng nhập, `AuthContext` giữ `user` trong state. `AppShell` dùng thông tin này để hiển thị:

- Tên user.
- Email.
- Menu sidebar phù hợp.
- Nút logout.
- Điều hướng admin nếu user có quyền admin.

Các module khác đọc hồ sơ gián tiếp qua API backend. Ví dụ:

- Gợi ý outfit dùng `gender`, `birthYear`, style profile và body profile.
- Phong thủy dùng năm sinh và ngày được chọn.
- Báo cáo/insight dùng hồ sơ cá nhân kết hợp tủ đồ và lịch mặc.

## 10. Kiểm thử gợi ý

### 10.1. Test đăng ký

1. Mở `/login`.
2. Chọn tab đăng ký.
3. Nhập email mới, tên và mật khẩu >= 6 ký tự.
4. Kiểm tra app tạo tài khoản và chuyển sang onboarding hoặc dashboard.
5. Kiểm tra database có user mới, mật khẩu là hash, không phải mật khẩu thô.

### 10.2. Test đăng nhập

1. Đăng nhập bằng tài khoản user thường.
2. Kiểm tra sidebar không hiện quyền admin.
3. Đăng xuất.
4. Đăng nhập bằng admin.
5. Kiểm tra có trang quản trị.

### 10.3. Test khóa tài khoản

1. Đăng nhập admin.
2. Khóa một user trong trang quản trị.
3. Đăng nhập lại bằng user bị khóa.
4. Kỳ vọng backend từ chối.

### 10.4. Test quên mật khẩu

1. Cấu hình SMTP qua biến môi trường.
2. Vào tab quên mật khẩu.
3. Nhập email thật đã đăng ký.
4. Kiểm tra email nhận OTP.
5. Nhập OTP và mật khẩu mới.
6. Đăng nhập bằng mật khẩu mới.

Nếu SMTP chưa cấu hình, `mail.service.js` sẽ chạy chế độ dev log. Chế độ này chỉ phù hợp demo local, không nên dùng production.

## 11. Rủi ro và điểm cần lưu ý

- `User.gender` hiện chấp nhận cả giá trị có dấu và alias không dấu. Khi chuẩn hóa dữ liệu lâu dài, nên migration về một bộ giá trị thống nhất.
- Frontend lưu JWT trong `localStorage`, dễ triển khai cho đồ án nhưng không mạnh bằng httpOnly cookie nếu triển khai production.
- Chưa có refresh token nên token hết hạn thì user cần đăng nhập lại.
- Chưa bắt buộc xác minh email khi đăng ký. Người dùng có thể dùng email giả, nhưng khi quên mật khẩu sẽ không nhận được OTP.
- SMTP secret phải đặt trong `.env`, không commit vào git và không ghi vào tài liệu.

## 12. Hướng phát triển

- Thêm xác minh email sau đăng ký.
- Thêm refresh token hoặc session store nếu muốn bảo mật cao hơn.
- Thêm nhật ký bảo mật: đăng nhập, đổi mật khẩu, reset mật khẩu.
- Thêm avatar người dùng.
- Thêm quản lý thiết bị đăng nhập.
- Tách enum giới tính và ngôn ngữ thành taxonomy sạch hơn nếu sau này đa ngôn ngữ quay lại.
