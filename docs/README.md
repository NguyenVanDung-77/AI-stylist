# Tài liệu dự án AI Stylist

Thư mục này chứa bộ tài liệu chính thức của dự án **AI Stylist** tại trạng thái code hiện tại. Mục tiêu của bộ tài liệu là giúp người đọc hiểu đầy đủ hệ thống, từ bài toán thực tế, kiến trúc, cơ sở dữ liệu, API, giao diện, luồng AI, tích hợp thời tiết cho đến cách chạy demo và kiểm thử.

Tài liệu được viết bằng tiếng Việt có dấu và bám theo mã nguồn trong hai thư mục `frontend` và `backend`. Tài liệu không ghi trực tiếp API key, mật khẩu thật, token thật hoặc thông tin bí mật. Khi cần nhắc đến cấu hình, tài liệu chỉ dùng tên biến môi trường như `GROQ_API_KEYS`, `OPENWEATHER_API_KEYS`, `JWT_SECRET`, `SMTP_PASS`.

## Thứ Tự Đọc Đề Xuất

Trước khi đi vào từng tài liệu kỹ thuật riêng lẻ, nên đọc file báo cáo tổng hợp theo bố cục đồ án tốt nghiệp:

- [00-bao-cao-do-an-tot-nghiep.md](00-bao-cao-do-an-tot-nghiep.md)  
  Tài liệu tổng hợp dạng báo cáo đồ án tốt nghiệp 8 tín chỉ, có phần mở đầu, phân tích yêu cầu, kiến trúc, cơ sở dữ liệu, chức năng, AI/tích hợp ngoài, UI/UX, bảo mật, kiểm thử, kết quả, hạn chế và hướng phát triển.

- [final_report/bao-cao-do-an-tot-nghiep.md](final_report/bao-cao-do-an-tot-nghiep.md) và [final_report/so-do-plantuml.md](final_report/so-do-plantuml.md)  
  Bản báo cáo chính thức theo bố cục đồ án tốt nghiệp và file PlantUML tách riêng để xuất sơ đồ. Hai file đã bao gồm phản hồi cá nhân hóa, cảnh báo ảnh gần trùng bằng dHash và kiểm tra trạng thái dịch vụ.

1. [01-project-overview.md](01-project-overview.md)  
   Giới thiệu tổng quan dự án, bài toán thực tế, đối tượng sử dụng, mục tiêu, phạm vi, ưu điểm và giới hạn.

2. [02-architecture.md](02-architecture.md)  
   Mô tả kiến trúc monolith nhẹ của hệ thống, cách frontend/backend trao đổi, vai trò từng lớp và lý do không dùng microservice.

3. [03-database-design.md](03-database-design.md)  
   Mô tả các collection/model chính trong MongoDB, quan hệ giữa dữ liệu và lý do thiết kế.

4. [04-api-reference.md](04-api-reference.md)  
   Liệt kê các nhóm API backend theo module: xác thực, tủ đồ, AI gợi ý, kế hoạch outfit, hành lý, lookbook, admin.

5. [05-feature-modules.md](05-feature-modules.md)  
   Tóm tắt 18 nhóm chức năng chính người dùng nhìn thấy trên web và cách các nhóm chức năng liên kết với dữ liệu/API.

6. [06-ai-weather-and-provider-integrations.md](06-ai-weather-and-provider-integrations.md)  
   Mô tả tích hợp Groq, OpenWeather, phong thủy, thử đồ AI, email OTP và Google Calendar.

7. [07-auth-security-roles.md](07-auth-security-roles.md)  
   Mô tả đăng ký/đăng nhập, JWT, phân quyền user/admin, super admin, đổi mật khẩu, quên mật khẩu, rate limiting và audit log.

8. [08-frontend-ui-ux.md](08-frontend-ui-ux.md)  
   Tài liệu giao diện frontend: routing, sidebar, weather theme, responsive layout, i18n và các nguyên tắc UI/UX hiện tại.

9. [09-setup-run-and-demo.md](09-setup-run-and-demo.md)  
   Hướng dẫn cài đặt, cấu hình `.env`, chạy backend/frontend và kịch bản demo chức năng.

10. [10-testing-and-quality-checklist.md](10-testing-and-quality-checklist.md)  
    Checklist kiểm thử thủ công, build/lint, kiểm tra tiếng Việt, kiểm tra provider fallback và các rủi ro còn lại.

11. [11-lo-trinh-doc-code-theo-chuc-nang.md](11-lo-trinh-doc-code-theo-chuc-nang.md)  
    Lộ trình dò code theo từng chức năng, đi từ trang frontend đến API, route, controller, service/model và dữ liệu phản hồi.

## Tài Liệu Chi Tiết Theo Chức Năng

Các file trong thư mục [features](features) đi sâu vào từng nhóm chức năng. Mỗi tài liệu mô tả mục tiêu, file code liên quan, API chính, dữ liệu sử dụng, luồng xử lý và biểu đồ PlantUML.

1. [Xác thực, tài khoản và hồ sơ người dùng](features/01-xac-thuc-tai-khoan-ho-so.md)
2. [Upload và phân tích quần áo](features/02-upload-va-phan-tich-quan-ao.md)
3. [Quản lý tủ đồ](features/03-quan-ly-tu-do.md)
4. [Stylist AI gợi ý outfit](features/04-stylist-ai-goi-y-outfit.md)
5. [Lịch sử outfit](features/05-lich-su-outfit.md)
6. [Lịch mặc đồ](features/06-lich-mac-do.md)
7. [Wishlist/Danh sách cần mua](features/07-wishlist-danh-sach-can-mua.md)
8. [Tủ đồ theo mùa](features/08-tu-do-theo-mua.md)
9. [Lookbook/Bộ sưu tập outfit](features/09-lookbook-bo-suu-tap-outfit.md)
10. [Báo cáo tủ đồ tổng thể](features/10-bao-cao-tu-do-tong-the.md)
11. [Insight cá nhân](features/11-insight-ca-nhan.md)
12. [Kế hoạch outfit](features/12-ke-hoach-outfit.md)
13. [Packing List/Kế hoạch hành lý](features/13-packing-list-ke-hoach-hanh-ly.md)
14. [Chấm điểm phối màu](features/14-cham-diem-phoi-mau.md)
15. [Dọn tủ đồ thông minh](features/15-don-tu-do-thong-minh.md)
16. [Thử đồ AI](features/16-thu-do-ai.md)
17. [Admin Dashboard/Quản trị](features/17-admin-dashboard-quan-tri.md)
18. [Taxonomy/Danh mục metadata](features/18-taxonomy-danh-muc-metadata.md)
19. [Tình trạng dịch vụ hệ thống](features/19-tinh-trang-dich-vu.md)
20. [Cá nhân hóa từ phản hồi outfit](features/20-ca-nhan-hoa-tu-phan-hoi-outfit.md)
21. [Phát hiện ảnh trang phục gần trùng](features/21-phat-hien-anh-gan-trung.md)

## Phạm Vi Hệ Thống Hiện Tại

AI Stylist là một web app quản lý tủ đồ cá nhân, gợi ý outfit theo hoàn cảnh, thời tiết, phong cách cá nhân, mùa, lịch sử mặc, phong thủy cơ bản và rule phối đồ. Dự án dùng kiến trúc **monolith Node.js/Express + React**, ưu tiên nhẹ, dễ chạy, dễ bảo trì và phù hợp với đồ án tốt nghiệp.

Các nhóm chức năng chính hiện có:

- Xác thực tài khoản, phân quyền user/admin.
- Hồ sơ cá nhân, phong cách và vóc dáng.
- Upload tối đa 3 ảnh/lượt, AI phân tích metadata bằng Groq, người dùng duyệt và chỉnh trước khi lưu.
- Quản lý tủ đồ, lọc, tìm kiếm, phân trang, yêu thích, chỉnh sửa và báo cáo tủ đồ.
- Gợi ý outfit bằng rule engine, scoring, thời tiết, lịch sử mặc, phong thủy, phản hồi hợp gu/chưa hợp hoặc đánh giá sao và giải thích bằng AI khi provider hoạt động.
- Lịch sử outfit, lịch mặc đồ, lookbook/bộ sưu tập, wishlist/cần mua.
- Kế hoạch outfit tương lai có dự báo thời tiết, đồng hồ đếm ngược và link thêm vào Google Calendar.
- Packing list/hành lý cho chuyến đi, dựa trên điểm đến, số ngày, thời tiết dự báo và tủ đồ hiện có.
- Dọn tủ thông minh, phát hiện nhóm đồ tương tự, ảnh local gần trùng bằng dHash, khoảng trống và món lệch hồ sơ.
- Chấm điểm phối màu giữa hai món đồ.
- Thử đồ AI qua chuỗi provider miễn phí/credit thấp, có fallback demo để luồng không bị gãy.
- Admin dashboard theo dõi user, món upload, lượt AI, lỗi provider, taxonomy, audit và tình trạng sẵn sàng của các dịch vụ cấu hình.

## Quy Ước Trong Tài Liệu

- “Backend” là thư mục `backend`, chạy bằng Node.js/Express.
- “Frontend” là thư mục `frontend`, chạy bằng React/Vite.
- “DB” là MongoDB qua Mongoose model.
- “Provider AI” là các dịch vụ như Groq, Hugging Face, Gemini Image, LightX, Mirrago, Replicate, FAL.
- “Fallback” là cơ chế trả kết quả rule/scoring/demo khi provider AI lỗi, hết quota hoặc bị giới hạn.
- Một số giá trị metadata trong DB được lưu ở dạng mã ổn định hoặc nhãn ngắn như `Tops`, `Bottoms`, `Hang ngay`, `Trung tinh`. Frontend chịu trách nhiệm hiển thị thành tiếng Việt có dấu bằng taxonomy/label mapping.

## Lưu Ý Bảo Mật

Không ghi trực tiếp các thông tin sau vào tài liệu:

- API key Groq, OpenWeather, Gemini, LightX, Mirrago, Replicate, FAL.
- SMTP password Brevo/Gmail/Resend.
- JWT secret.
- Mật khẩu tài khoản thật.
- Token cá nhân.

Khi cần mô tả cấu hình, chỉ ghi dạng:

```env
GROQ_API_KEYS=your_groq_key_1,your_groq_key_2
OPENWEATHER_API_KEYS=your_openweather_key
JWT_SECRET=your_jwt_secret
SMTP_HOST=smtp-relay.brevo.com
SMTP_USER=your_smtp_user
SMTP_PASS=your_smtp_password
```

## Trạng Thái Tài Liệu

Bộ tài liệu này mô tả hệ thống theo trạng thái code hiện tại. Nếu sau này thêm chức năng mới, cần cập nhật đồng thời các file liên quan, đặc biệt là:

- [03-database-design.md](03-database-design.md) nếu thêm model/collection.
- [04-api-reference.md](04-api-reference.md) nếu thêm/sửa endpoint.
- [05-feature-modules.md](05-feature-modules.md) nếu thêm chức năng người dùng.
- [06-ai-weather-and-provider-integrations.md](06-ai-weather-and-provider-integrations.md) nếu thêm provider AI/API ngoài.
- [07-auth-security-roles.md](07-auth-security-roles.md) nếu thay đổi xác thực, phân quyền hoặc bảo mật.
