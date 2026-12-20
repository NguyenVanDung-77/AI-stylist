# SƠ ĐỒ PLANTUML CHO BÁO CÁO ĐỒ ÁN TỐT NGHIỆP

Sinh viên: Nguyễn Văn Dũng  
Mã sinh viên: 4551190009  
Đề tài: Xây dựng hệ thống quản lý tủ trang phục thông minh

Tệp này chứa riêng mã PlantUML của các sơ đồ dùng trong báo cáo. Khi xuất bản báo cáo chính sang DOCX, có thể render từng sơ đồ thành ảnh rồi chèn vào đúng vị trí hình tương ứng.

## Hình 3.1. Sơ đồ Use Case tổng quát

```plantuml
@startuml
left to right direction
skinparam packageStyle rectangle
skinparam actorStyle awesome

actor "Người dùng" as User
actor "Quản trị viên" as Admin
actor "Google Identity" as Google
actor "Groq API" as Groq
actor "Weather API" as Weather
actor "Try-on Provider" as TryOn

rectangle "AI Stylist" {
  usecase "Đăng ký tài khoản" as UC_Register
  usecase "Đăng nhập local" as UC_Login
  usecase "Đăng nhập Google" as UC_Google
  usecase "Khôi phục mật khẩu" as UC_Reset
  usecase "Hoàn tất onboarding" as UC_Onboarding
  usecase "Cập nhật hồ sơ cá nhân" as UC_Profile
  usecase "Quản lý tủ đồ" as UC_Wardrobe
  usecase "Upload và phân tích ảnh" as UC_Upload
  usecase "Tạo gợi ý outfit" as UC_Rec
  usecase "Lưu và theo dõi outfit" as UC_Outfit
  usecase "Lập kế hoạch outfit" as UC_Plan
  usecase "Ghi lịch mặc" as UC_Wear
  usecase "Gợi ý cần mua" as UC_Wishlist
  usecase "Tạo lookbook" as UC_Lookbook
  usecase "Xem báo cáo và insight" as UC_Report
  usecase "Dọn tủ thông minh" as UC_Cleanup
  usecase "Thử đồ ảo" as UC_TryOn
  usecase "Chấm phối màu" as UC_Color
  usecase "Lập danh sách hành lý" as UC_Packing
  usecase "Quản trị user" as UC_AdminUser
  usecase "Quản trị taxonomy" as UC_AdminTaxonomy
}

User --> UC_Register
User --> UC_Login
User --> UC_Google
User --> UC_Reset
User --> UC_Onboarding
User --> UC_Profile
User --> UC_Wardrobe
User --> UC_Upload
User --> UC_Rec
User --> UC_Outfit
User --> UC_Plan
User --> UC_Wear
User --> UC_Wishlist
User --> UC_Lookbook
User --> UC_Report
User --> UC_Cleanup
User --> UC_TryOn
User --> UC_Color
User --> UC_Packing

Admin --> UC_AdminUser
Admin --> UC_AdminTaxonomy
Admin --> UC_Report

UC_Google ..> Google : xác minh credential
UC_Upload ..> Groq : phân tích metadata
UC_Rec ..> Groq : giải thích và chọn candidate
UC_Rec ..> Weather : lấy thời tiết
UC_Plan ..> Weather : lấy dự báo
UC_TryOn ..> TryOn : sinh ảnh thử đồ
@enduml
```

## Hình 3.2. Sơ đồ Use Case quản lý tài khoản và hồ sơ

```plantuml
@startuml
left to right direction
actor "Người dùng" as User
actor "Google Identity" as Google
actor "SMTP Mail" as Mail

rectangle "Tài khoản và hồ sơ" {
  usecase "Đăng ký bằng email/mật khẩu" as Register
  usecase "Đăng nhập bằng email/mật khẩu" as Login
  usecase "Đăng nhập bằng Google" as GoogleLogin
  usecase "Quên mật khẩu" as Forgot
  usecase "Đặt lại mật khẩu bằng OTP" as Reset
  usecase "Hoàn tất onboarding" as Onboarding
  usecase "Cập nhật hồ sơ cơ bản" as BasicProfile
  usecase "Cập nhật hồ sơ phong cách" as StyleProfile
  usecase "Cập nhật hồ sơ vóc dáng" as BodyProfile
  usecase "Đổi mật khẩu" as ChangePassword
}

User --> Register
User --> Login
User --> GoogleLogin
User --> Forgot
User --> Reset
User --> Onboarding
User --> BasicProfile
User --> StyleProfile
User --> BodyProfile
User --> ChangePassword

GoogleLogin ..> Google : verifyIdToken
Forgot ..> Mail : gửi OTP
Reset ..> Forgot : sử dụng OTP còn hạn
@enduml
```

## Hình 3.3. Sơ đồ Use Case quản lý tủ đồ

```plantuml
@startuml
left to right direction
actor "Người dùng" as User
actor "Groq API" as Groq

rectangle "Quản lý tủ đồ" {
  usecase "Upload ảnh trang phục" as Upload
  usecase "Phân tích metadata nháp bằng AI" as Analyze
  usecase "Duyệt và chỉnh metadata" as Review
  usecase "Lưu món vào tủ" as Save
  usecase "Xem danh sách tủ đồ" as List
  usecase "Lọc theo metadata" as Filter
  usecase "Sửa thông tin món" as Edit
  usecase "Đánh dấu yêu thích" as Favorite
  usecase "Xóa món" as Delete
  usecase "Xem phân tích tổng quan" as Analytics
}

User --> Upload
Upload --> Analyze
Analyze ..> Groq : prompt nhận diện ảnh
Analyze --> Review
Review --> Save
User --> List
User --> Filter
User --> Edit
User --> Favorite
User --> Delete
User --> Analytics
@enduml
```

## Hình 3.4. Sơ đồ Use Case gợi ý outfit và lịch mặc

```plantuml
@startuml
left to right direction
actor "Người dùng" as User
actor "Groq API" as Groq
actor "Weather API" as Weather

rectangle "Gợi ý outfit" {
  usecase "Chọn dịp/ngữ cảnh" as Occasion
  usecase "Lấy thời tiết hiện tại" as CurrentWeather
  usecase "Bật gợi ý phong thủy" as FengShui
  usecase "Sinh candidate outfit" as Candidate
  usecase "Chấm điểm outfit" as Score
  usecase "AI chọn/giải thích" as Explain
  usecase "Fallback rule engine" as Fallback
  usecase "Đổi món chưa hợp" as Replace
  usecase "Lưu outfit" as SaveOutfit
  usecase "Đánh dấu đã mặc" as MarkWorn
  usecase "Xem lịch sử outfit" as History
}

User --> Occasion
Occasion --> CurrentWeather
Occasion --> FengShui
CurrentWeather ..> Weather
Occasion --> Candidate
Candidate --> Score
Score --> Explain
Explain ..> Groq
Explain ..> Fallback : khi AI lỗi hoặc không đúng định dạng
User --> Replace
User --> SaveOutfit
User --> MarkWorn
User --> History
@enduml
```

## Hình 3.5. Sơ đồ kiến trúc tổng quát

```plantuml
@startuml
skinparam componentStyle rectangle
skinparam packageStyle rectangle

node "Browser" {
  component "React/Vite Frontend" as FE
  component "AuthContext\nWeatherContext\nI18nContext" as Contexts
  component "Pages\nDashboard, Wardrobe,\nRecommendation, Wishlist,\nTry-on, Cleanup..." as Pages
}

node "Node.js Backend" {
  component "Express server.js" as Server
  component "Routes" as Routes
  component "Controllers" as Controllers
  component "Middlewares\nrequireAuth, requireAdmin" as Middlewares
  component "Services\nGroq, Weather, Color,\nFeng Shui, Try-on, Mail" as Services
  folder "uploads" as Uploads
}

database "MongoDB" as Mongo
cloud "External APIs" {
  component "Groq" as Groq
  component "OpenWeather" as Weather
  component "Gradio / LightX compatible try-on" as Provider
  component "Google Identity" as Google
  component "SMTP" as SMTP
}

FE --> Contexts
FE --> Pages
Pages --> Server : REST API / axios
Server --> Middlewares
Server --> Routes
Routes --> Controllers
Controllers --> Mongo : Mongoose
Controllers --> Uploads : static file URL
Controllers --> Services
Services --> Groq
Services --> Weather
Services --> Provider
Services --> Google
Services --> SMTP
@enduml
```

## Hình 3.6. Sơ đồ dữ liệu tổng quát

```plantuml
@startuml
hide methods
skinparam classAttributeIconSize 0

class User {
  name
  email
  password
  authProvider
  googleId
  avatarUrl
  gender
  birthYear
  birthDate
  role
  status
  language
  lastLoginAt
  onboardingCompleted
  resetPasswordToken
  resetPasswordExpires
}

class StyleProfile {
  userId
  preferredStyles[]
  avoidStyles[]
  preferredColors[]
  avoidColors[]
  preferredFits[]
  boldnessLevel
  commonOccasions[]
  notes
}

class BodyProfile {
  userId
  heightCm
  weightKg
  bodyShape
  fitPreference
  comfortNotes
}

class WardrobeItem {
  userId
  originalName
  image_url
  image_hash
  category
  hex_colors[]
  detected_tags[]
  pattern
  season
  occasion
  material
  style
  fit
  length
  warmth_level
  color_family
  isFavorite
  metadata_source
  last_worn_date
}

class Outfit {
  userId
  items[]
  occasion
  source
  explanation
  scores
  isFavorite
  wornDate
}

class WearLog {
  userId
  outfitId
  itemIds[]
  wornDate
  occasion
  rating
  notes
}

class RecommendationFeedback {
  userId
  itemIds[]
  occasion
  feedbackType
  reason
  rating
  target
  createdAt
}

class WishlistItem {
  userId
  title
  category
  color_family
  season
  priority
  reason
  source
  status
}

class LookbookCollection {
  userId
  name
  slug
  description
  coverColor
  outfitIds[]
}

class OutfitPlan {
  userId
  title
  occasion
  customOccasion
  scheduledAt
  location
  weather
  outfitSnapshot
  source
  fengShui
  status
}

class TryOnSession {
  userId
  personImageUrl
  resultImageUrl
  provider
  status
  itemIds[]
  prompt
  note
  error
}

class Taxonomy {
  type
  code
  label.vi
  label.en
  description.vi
  description.en
  sortOrder
  isActive
  createdBy
}

class AuditLog {
  actorId
  actorRole
  action
  targetType
  targetId
  metadata
}

User "1" --> "0..1" StyleProfile
User "1" --> "0..1" BodyProfile
User "1" --> "0..*" WardrobeItem
User "1" --> "0..*" Outfit
User "1" --> "0..*" WearLog
User "1" --> "0..*" RecommendationFeedback
User "1" --> "0..*" WishlistItem
User "1" --> "0..*" LookbookCollection
User "1" --> "0..*" OutfitPlan
User "1" --> "0..*" TryOnSession
Outfit "1" --> "1..*" WardrobeItem
WearLog "0..*" --> "0..*" WardrobeItem
RecommendationFeedback "0..*" --> "1..*" WardrobeItem
LookbookCollection "1" --> "0..*" Outfit
TryOnSession "1" --> "1..2" WardrobeItem
User "admin" --> "0..*" Taxonomy
User "admin" --> "0..*" AuditLog
@enduml
```

## Hình 3.7. Activity upload và lưu trang phục

```plantuml
@startuml
start
:Người dùng chọn ảnh;
if (Ảnh hợp lệ?) then (Có)
  :Frontend gửi ảnh đến /api/upload/analyze;
  :Backend lưu file tạm qua multer;
  :Gọi AI phân tích metadata nháp;
  if (AI khả dụng?) then (Có)
    :Trả category, màu, style, season,\noccasion, material, fit, length;
  else (Không)
    :Trả metadata fallback hoặc yêu cầu nhập thủ công;
  endif
  :Người dùng kiểm tra và chỉnh metadata;
  if (Người dùng xác nhận lưu?) then (Có)
    :Frontend gửi ảnh và metadata đến /api/upload;
    :Backend lưu file vào uploads;
    :Tạo WardrobeItem theo userId;
    :Hiển thị món trong tủ đồ;
  else (Không)
    :Hủy thao tác;
  endif
else (Không)
  :Hiển thị lỗi định dạng hoặc số lượng;
endif
stop
@enduml
```

## Hình 3.8. Sequence đăng ký tài khoản local

```plantuml
@startuml
actor User
participant "Login.jsx" as FE
participant "POST /api/auth/register" as API
participant "auth.controller.js" as Auth
database "User" as DB

User -> FE: Nhập name, email, password
FE -> API: Gửi request đăng ký
API -> Auth: register(req, res)
Auth -> Auth: Kiểm tra name, email, password
Auth -> DB: findOne({ email })
DB --> Auth: Không tồn tại
Auth -> Auth: bcrypt.hash(password)
Auth -> DB: create(User)
DB --> Auth: User đã tạo
Auth -> Auth: sign JWT
Auth --> FE: token + user
FE --> User: Điều hướng onboarding hoặc dashboard
@enduml
```

## Hình 3.9. Sequence đăng nhập Google

```plantuml
@startuml
actor User
participant "Login.jsx" as FE
participant "Google Button" as GButton
participant "POST /api/auth/google" as API
participant "google-auth-library" as Google
participant "auth.controller.js" as Auth
database "User" as DB

User -> FE: Bấm đăng nhập Google
FE -> GButton: Nhận credential
FE -> API: Gửi credential
API -> Auth: loginWithGoogle()
Auth -> Google: verifyIdToken()
Google --> Auth: payload email, name, avatar, email_verified
Auth -> DB: findOne({ email })
alt Email đã tồn tại
  Auth -> DB: Gắn googleId/avatar nếu cần
else Email chưa tồn tại
  Auth -> Auth: Tạo password ngẫu nhiên đã hash
  Auth -> DB: Tạo User authProvider=google
end
Auth -> Auth: sign JWT
Auth --> FE: token + user
FE --> User: Vào hệ thống
@enduml
```

## Hình 3.10. Sequence gợi ý outfit

```plantuml
@startuml
actor User
participant "Recommendation.jsx" as FE
participant "POST /api/recommendation/generate" as API
participant "recommendation.controller.js" as Rec
participant "weatherClient.js" as Weather
participant "fengShui.service.js" as Feng
participant "Groq" as Groq
database "WardrobeItem" as Items
database "RecommendationFeedback" as Feedback
database "WearLog" as Logs
database "StyleProfile" as Style

User -> FE: Chọn dịp/ngữ cảnh và bấm tạo gợi ý
FE -> API: occasion, customOccasion, weather, fengShui option
API -> Rec: generateRecommendation()
Rec -> Items: Lấy tủ đồ của user
Rec -> Feedback: Lấy phản hồi gần đây
Rec -> Logs: Lấy lịch mặc có rating
Rec -> Style: Lấy hồ sơ phong cách
Rec -> Weather: Lấy hoặc chuẩn hóa thời tiết
Rec -> Feng: Tính ngữ cảnh phong thủy nếu bật
Rec -> Rec: Chia item theo vai trò áo/quần/giày/áo khoác
Rec -> Rec: Tạo candidate outfit
Rec -> Rec: Chấm điểm màu, dịp, thời tiết, độ mới, phong thủy
Rec -> Rec: Tổng hợp affinity và điều chỉnh gu cá nhân (-18..18)
alt Groq khả dụng
  Rec -> Groq: Gửi candidate đã chấm điểm
  Groq --> Rec: JSON chọn outfit và giải thích
else Groq lỗi hoặc response sai định dạng
  Rec -> Rec: Dùng rule fallback/scoring
end
Rec --> API: outfit, scores, explanation, wishlistAdvice, personalization
API --> FE: Kết quả
FE --> User: Hiển thị outfit và lưu draft sessionStorage
@enduml
```

## Hình 3.11. Sequence đổi món trong outfit

```plantuml
@startuml
actor User
participant "Recommendation.jsx" as FE
participant "POST /api/recommendation/replace" as API
participant "recommendation.controller.js" as Rec
database "WardrobeItem" as Items

User -> FE: Bấm đổi áo/quần/giày/áo khoác
FE -> API: currentOutfit + role cần đổi
API -> Rec: replaceRecommendationItem()
Rec -> Items: Lấy item cùng user
Rec -> Rec: Loại bỏ item đang dùng
Rec -> Rec: Chấm lại ứng viên thay thế theo rule
alt Có món phù hợp
  Rec --> FE: Outfit mới + lý do
else Không có món phù hợp
  Rec --> FE: Thông báo thiếu lựa chọn
end
FE --> User: Cập nhật giao diện outfit
@enduml
```

## Hình 3.12. Sequence gợi ý cần mua

```plantuml
@startuml
actor User
participant "Wishlist.jsx" as FE
participant "GET /api/wishlist/suggestions" as API
participant "wishlist.controller.js" as WC
participant "Groq" as Groq
database "WardrobeItem" as Items
database "WishlistItem" as Wishlist

User -> FE: Chọn mục tiêu cần mua
FE -> API: goal, mode, detail
API -> WC: getSuggestions()
WC -> Items: Đọc tủ đồ hiện tại
WC -> Wishlist: Đọc danh sách đã lưu để tránh trùng
alt detail=football
  WC -> WC: Ưu tiên giày đá bóng/futsal,\náo đá bóng, quần short thể thao
else mục tiêu khác
  WC -> WC: Phân tích khoảng trống tủ đồ theo rule
end
alt mode=ai và Groq khả dụng
  WC -> Groq: Xin gợi ý cá nhân hóa
  Groq --> WC: Danh sách item nên mua
else
  WC -> WC: Dùng rule fallback
end
WC --> FE: suggestions + diagnosis
User -> FE: Thêm một hoặc tất cả gợi ý
FE -> API: POST /api/wishlist hoặc /suggestions/import
API -> WC: Lưu WishlistItem
@enduml
```

## Hình 3.13. Sequence dọn tủ thông minh

```plantuml
@startuml
actor User
participant "WardrobeCleanup.jsx" as FE
participant "GET /api/cleanup" as API
participant "cleanup.controller.js" as Cleanup
participant "Groq" as Groq
database "WardrobeItem" as Items
database "User" as UserDB
database "StyleProfile" as Style
folder "uploads/" as Uploads

User -> FE: Mở trang dọn tủ
FE -> API: GET /api/cleanup
API -> Cleanup: getCleanup()
Cleanup -> Items: Lấy toàn bộ tủ đồ user
Cleanup -> UserDB: Lấy hồ sơ user
Cleanup -> Style: Lấy hồ sơ phong cách
Cleanup -> Uploads: Bổ sung dHash cho ảnh local thiếu image_hash
Cleanup -> Cleanup: Phát hiện trùng vai trò,\ntrùng màu/style, ít mặc, lệch phong cách
Cleanup -> Cleanup: So sánh dHash có guard loại đồ,\nđộ dài và mùa để tìm ảnh gần trùng
Cleanup -> Cleanup: Tạo nhóm so sánh và item nên xem lại
Cleanup --> FE: summary + groups + recommendations
FE --> User: Hiển thị card chuyên nghiệp, có item so sánh
User -> FE: Tick chọn item
User -> FE: Có thể mở chi tiết hoặc xóa hàng loạt
FE -> API: DELETE /api/cleanup/items/bulk
API -> Cleanup: Xóa các item thuộc user
@enduml
```

## Hình 3.14. Sequence thử đồ ảo

```plantuml
@startuml
actor User
participant "VirtualTryOn.jsx" as FE
participant "POST /api/try-on" as API
participant "tryon.controller.js" as TryOnController
participant "tryOnProvider.js" as ProviderService
participant "External Provider" as Provider
database "WardrobeItem" as Items
database "TryOnSession" as Session
folder "uploads" as Files

User -> FE: Chọn ảnh người và 1-2 món đồ
FE -> API: multipart personImage + itemIds
API -> TryOnController: createTryOn()
TryOnController -> Files: Lưu ảnh người
TryOnController -> Items: Lấy item theo userId
TryOnController -> ProviderService: build garments
alt Một món
  ProviderService -> Provider: Thử áo/quần/váy/áo khoác
else Hai món
  ProviderService -> Provider: Thử theo chuỗi món trên trước, quần sau
end
Provider --> ProviderService: Ảnh kết quả hoặc lỗi
ProviderService --> TryOnController: resultImageUrl, provider, note
TryOnController -> Session: Lưu TryOnSession
TryOnController --> FE: session
FE --> User: Hiển thị ảnh thử đồ và lịch sử phiên
@enduml
```

## Hình 3.15. Activity lập kế hoạch outfit

```plantuml
@startuml
start
:Người dùng chọn dịp, thời gian và địa điểm;
:Frontend gửi /api/recommendation/plans;
:Backend lấy dự báo thời tiết gần thời điểm mặc;
:Backend tạo outfitSnapshot bằng rule gợi ý outfit;
:Lưu OutfitPlan trạng thái active;
:Hiển thị kế hoạch ở trang Kế hoạch;
if (Đến thời điểm cần refresh dự báo?) then (Có)
  :GET /plans hoặc POST /plans/:id/refresh;
  :Lấy dự báo mới;
  :Tạo lại outfitSnapshot nếu cần;
  :Cập nhật lastWeatherRefreshAt và nextWeatherRefreshAt;
else (Không)
  :Giữ kế hoạch hiện tại;
endif
:Người dùng có thể mở URL tạo sự kiện Google Calendar;
stop
@enduml
```

## Hình 3.16. Sequence báo cáo và insight cá nhân

```plantuml
@startuml
actor User
participant "Dashboard/Report/Insight UI" as FE
participant "wardrobe.controller.js" as Wardrobe
participant "insight.controller.js" as Insight
database "WardrobeItem" as Items
database "Outfit" as Outfits
database "WearLog" as Logs
database "WishlistItem" as Wishlist

User -> FE: Mở dashboard/báo cáo/insight
FE -> Wardrobe: GET /api/wardrobe/analytics hoặc /report
Wardrobe -> Items: Thống kê metadata, màu, mùa, dịp
Wardrobe -> Logs: Đọc lịch mặc nếu cần
Wardrobe --> FE: summary, chart, gap
FE -> Insight: GET /api/insights
Insight -> Items: Đọc tủ đồ
Insight -> Logs: Đọc lịch mặc gần đây
Insight -> Wishlist: Đọc món đang cần mua
Insight -> Outfits: Đọc outfit đã lưu
Insight --> FE: insight cá nhân, gợi ý tuần, cảnh báo khoảng trống
FE --> User: Hiển thị phân tích
@enduml
```

## Hình 3.17. Sequence quản trị hệ thống

```plantuml
@startuml
actor "Admin" as Admin
participant "AdminDashboard.jsx" as FE
participant "requireAuth" as Auth
participant "requireAdmin" as Guard
participant "admin.controller.js" as AC
participant "serviceStatus.service.js" as Status
database "User" as UserDB
database "Taxonomy" as TaxonomyDB
database "AuditLog" as AuditDB
database "MongoDB" as Mongo
cloud "Groq API" as Groq

Admin -> FE: Mở /admin
FE -> Auth: Gửi JWT
Auth -> Guard: Kiểm tra role admin
Guard -> AC: Cho phép request
Admin -> FE: Bấm kiểm tra lại tình trạng dịch vụ
FE -> AC: GET /api/admin/service-status?refresh=true
AC -> Status: getSystemStatus()
Status -> Mongo: Ping kết nối
Status -> Groq: models.list() cho từng key
Status --> AC: Trạng thái/model/số key hợp lệ, không có secret
AC --> FE: Trạng thái Backend, MongoDB và provider
Admin -> FE: Khóa/mở user, đổi role, đổi mật khẩu
FE -> AC: PUT /api/admin/users/:id/...
AC -> UserDB: Cập nhật tài khoản
AC -> AuditDB: Ghi audit log
Admin -> FE: Quản lý taxonomy
FE -> AC: GET/POST/PUT /api/admin/taxonomies
AC -> TaxonomyDB: Đọc hoặc cập nhật taxonomy
AC -> AuditDB: Ghi audit log
AC --> FE: Kết quả
@enduml
```
