# 01. Tổng quan dự án

## 1. Tên và định hướng sản phẩm

**AI Stylist** là một web app hỗ trợ người dùng quản lý tủ đồ cá nhân và gợi ý phối đồ thông minh. Sản phẩm tập trung vào bài toán rất thực tế: người dùng có nhiều quần áo nhưng thường không biết nên mặc gì, món nào hợp với dịp nào, món nào ít dùng, tủ đồ đang thiếu gì, khi đi du lịch nên mang gì và làm sao tận dụng chính những món đã có.

Định hướng sản phẩm hiện tại là:

- Nhẹ, dễ chạy, không phụ thuộc kiến trúc microservice nặng.
- Nhiều chức năng thực tế, phù hợp demo đồ án tốt nghiệp.
- AI hỗ trợ phân tích và giải thích, nhưng logic cốt lõi vẫn có rule engine/scoring để ổn định.
- Dữ liệu tủ đồ do user quản lý là trung tâm của hệ thống.
- Không xây dựng hệ thống computer vision local nặng như CLIP, ResNet, vector embedding, Redis queue hay realtime socket trong MVP.

Thông điệp sản phẩm phù hợp nhất là: **AI stylist dựa trên tủ đồ do người dùng quản lý**, không phải một nền tảng computer vision nặng.

## 2. Bài toán thực tế

Người dùng thường gặp các vấn đề sau:

- Có nhiều quần áo nhưng không nhớ hết mình đang có gì.
- Không biết phối áo/quần theo dịp, màu sắc, thời tiết.
- Mua thêm đồ nhưng mua trùng màu, trùng phong cách hoặc không dễ phối.
- Đi du lịch không biết nên mang bao nhiêu bộ, mang món nào để tối ưu vali.
- Không biết món nào lâu chưa mặc, món nào nên loại bỏ hoặc donate.
- Khi thời tiết thay đổi, outfit đã chuẩn bị trước có thể không còn phù hợp.
- Muốn lưu lại các outfit đẹp thành album/lookbook để dùng lại.

AI Stylist giải quyết bài toán này bằng cách biến tủ đồ thành một hệ thống dữ liệu có metadata rõ ràng: loại đồ, phong cách, dịp mặc, nhóm màu, mùa, form dáng, chất liệu, độ ấm, lịch sử mặc, trạng thái yêu thích. Từ đó hệ thống có thể lọc, chấm điểm, gợi ý, lên kế hoạch và báo cáo.

## 3. Đối tượng sử dụng

### User thông thường

User là người dùng chính của hệ thống. User có thể:

- Đăng ký/đăng nhập tài khoản.
- Cập nhật hồ sơ cá nhân, phong cách, vóc dáng.
- Upload ảnh quần áo và chỉnh metadata.
- Quản lý tủ đồ cá nhân.
- Nhận gợi ý outfit theo dịp, thời tiết, phong thủy, lịch sử mặc.
- Lưu outfit, đánh dấu mặc hôm nay.
- Tạo kế hoạch outfit tương lai.
- Tạo packing list cho chuyến đi.
- Tạo wishlist món cần mua.
- Xem báo cáo tủ đồ và insight cá nhân.
- Tạo lookbook/bộ sưu tập outfit.

### Admin

Admin quản trị hệ thống. Admin có thể:

- Xem dashboard hệ thống.
- Quản lý user.
- Khóa/mở user.
- Nâng/hạ role user/admin trong phạm vi cho phép.
- Đổi mật khẩu hỗ trợ user.
- Quản lý taxonomy dùng cho metadata.
- Xem chỉ số upload, AI, outfit, lỗi provider.

### Super admin

Super admin là tài khoản admin cố định theo cấu hình hệ thống. Super admin không bị tự khóa, không tự hạ xuống user và dùng để bảo vệ quyền quản trị cao nhất trong demo/hệ thống.

## 4. Mục tiêu đồ án

Dự án phù hợp với đồ án tốt nghiệp 8 tín chỉ vì có đủ các nhóm nội dung:

- Web app fullstack hoàn chỉnh.
- Backend Node.js/Express theo mô hình monolith.
- Frontend React/Vite có nhiều trang chức năng.
- MongoDB/Mongoose với nhiều collection liên kết.
- Xác thực, phân quyền, bảo mật cơ bản.
- Tích hợp AI và API ngoài.
- Rule engine riêng để tăng tính ổn định.
- Dữ liệu người dùng, thống kê, báo cáo, lịch sử.
- Admin dashboard.
- UI/UX có định hướng theo domain thời trang.
- Các chức năng thực tế như packing list, wear history, wishlist, outfit planner.

## 5. Phạm vi chức năng hiện tại

Hệ thống hiện có các chức năng chính sau:

### Xác thực và tài khoản

- Đăng ký.
- Đăng nhập.
- JWT authentication.
- Hồ sơ người dùng.
- Đổi mật khẩu.
- Quên mật khẩu qua OTP email.
- Rate limiting cơ bản cho đăng ký/đăng nhập/quên mật khẩu.
- Phân quyền user/admin.

### Tủ đồ

- Upload ảnh quần áo.
- Phân tích metadata bằng AI.
- Duyệt/chỉnh metadata trước khi lưu.
- Lưu ảnh và metadata vào tủ đồ.
- Tìm kiếm, lọc, phân trang.
- Yêu thích món đồ.
- Chỉnh sửa/xóa món đồ.
- Thống kê tủ đồ.
- Báo cáo tủ đồ tổng thể.

### Gợi ý outfit

- Chọn dịp bằng chip nhanh hoặc nhập ngữ cảnh tùy chỉnh.
- Có chi tiết bổ sung theo dịp như thể thao, tiệc tùng, hằng ngày.
- Dựa vào thời tiết hiện tại.
- Có thể bật gợi ý phong thủy theo năm sinh/ngày.
- Rule engine backend ràng buộc logic phối đồ.
- Scoring màu, dịp, thời tiết, độ mới, phong thủy.
- AI/Groq viết giải thích nếu provider hoạt động.
- Fallback scoring khi AI lỗi.
- Ghi nhận thích/không hợp/rating để điều chỉnh có giới hạn score theo gu cá nhân ở các lần gợi ý sau.
- Lưu outfit.
- Đánh dấu outfit đã mặc.

### Kế hoạch outfit

- Tạo kế hoạch mặc đồ cho thời điểm tương lai.
- Chọn ngày giờ, dịp, ngữ cảnh.
- Lấy dự báo thời tiết gần thời điểm đích.
- Tự làm mới dự báo theo chu kỳ khi mở lại/truy cập.
- Có đồng hồ đếm ngược.
- Có link thêm vào Google Calendar, không phụ thuộc Calendar API.

### Packing list

- Nhập điểm đến, điểm đến khác, ngày bắt đầu, số ngày, loại chuyến đi.
- Dựa vào forecast để chọn outfit theo ngày.
- Gom checklist vali theo nhóm đồ.
- Gợi ý vật dụng thêm và mẹo xếp vali.

### Wear History

- Ghi lại ngày đã mặc outfit/món nào.
- Thống kê món mặc nhiều, món lâu chưa mặc, món chưa từng mặc.
- Dữ liệu này hỗ trợ dọn tủ và gợi ý outfit ít lặp hơn.

### Wishlist

- Gợi ý món cần mua dựa trên khoảng trống trong tủ đồ.
- Lưu món cần mua, ưu tiên, trạng thái đang cần mua/đã mua/bỏ qua.
- Gợi ý kiểu món nên mua, không tích hợp shop thật.

### Lookbook

- Tạo album outfit theo bối cảnh.
- Thêm outfit đã lưu vào album.
- Mỗi album hiển thị ảnh đại diện gọn, không nhồi quá nhiều outfit trên card.
- Xem chi tiết album để thấy toàn bộ outfit.

### Báo cáo và insight

- Chấm điểm tủ đồ tổng thể.
- Phân tích màu, category, phong cách, trùng lặp, độ sẵn sàng theo thời tiết.
- Insight cá nhân như màu dùng nhiều, món thiếu, style hay dùng, món chưa từng mặc.

### Dọn tủ

- Rule scan nhanh.
- AI scan bằng Groq nếu có key/quota.
- Phát hiện nhóm tương tự, khoảng trống, món lệch hồ sơ và ảnh gần trùng bằng dHash local.
- Chọn nhiều món để xóa.

### Thử đồ AI

- Upload ảnh người.
- Chọn tối đa một món phần trên và một quần.
- Hệ thống xử lý theo chuỗi: phần trên trước, phần dưới sau.
- Thử nhiều provider như Hugging Face, LightX, Mirrago, Gemini Image, Replicate, FAL tùy cấu hình.
- Fallback demo khi provider lỗi hoặc hết quota.

### Admin

- Dashboard tổng quan.
- User management.
- Taxonomy management.
- Audit log.
- Thống kê provider AI và lỗi.
- Kiểm tra tình trạng Backend, MongoDB, Groq, LightX, OpenWeather và SMTP mà không lộ secret.

## 6. Công nghệ sử dụng

### Frontend

- React 19.
- Vite.
- React Router.
- Axios.
- Lucide React icons.
- CSS thuần theo theme riêng.

### Backend

- Node.js.
- Express 5.
- MongoDB.
- Mongoose.
- JWT.
- bcrypt.
- multer.
- sharp.
- nodemailer.
- express-rate-limit.
- Groq SDK.
- Gradio client cho Hugging Face Spaces.

### API/Provider ngoài

- Groq API: phân tích ảnh và giải thích outfit/dọn tủ.
- OpenWeatherMap API: thời tiết hiện tại và dự báo.
- Brevo SMTP hoặc SMTP tương thích: gửi OTP quên mật khẩu.
- Google Calendar deep link: thêm kế hoạch vào lịch.
- Các provider thử đồ AI: Hugging Face, LightX, Mirrago, Gemini Image, Replicate, FAL.

## 7. Ưu điểm

- Kiến trúc nhẹ, phù hợp laptop và đồ án.
- Không cần Redis, queue, socket, vector database trong MVP.
- Backend có rule engine nên không phụ thuộc hoàn toàn vào AI.
- Có nhiều chức năng liên kết chặt: tủ đồ, outfit, lịch mặc, dọn tủ, wishlist, packing, plan.
- Có phân quyền admin/user rõ ràng.
- Có tích hợp thời tiết và phong thủy, tạo điểm nhấn riêng.
- Có provider fallback để demo không bị gãy khi API ngoài lỗi.
- Có dữ liệu thống kê và báo cáo, giúp đồ án có chiều sâu.

## 8. Giới hạn hiện tại

- Chưa có test tự động đầy đủ; hiện chủ yếu kiểm thử thủ công.
- Try-on AI phụ thuộc provider miễn phí/credit, có thể chậm hoặc hết quota.
- Chưa tích hợp shop thật cho wishlist.
- Chưa có notification riêng trong web; kế hoạch outfit dùng Google Calendar để thông báo.
- Chưa có mobile app native.
- Một số provider AI sinh ảnh có giới hạn quota, billing hoặc yêu cầu key hợp lệ.
- Chức năng phong thủy ở mức gợi ý màu/ngũ hành và ngày âm/can chi cơ bản, không phải công cụ tử vi chuyên sâu.

## 9. Lý do chọn kiến trúc monolith

Dự án này ưu tiên tính hoàn thiện, dễ demo và dễ bảo trì. Với quy mô hiện tại, microservice sẽ làm hệ thống nặng hơn không cần thiết:

- Tăng số service cần chạy.
- Tăng cấu hình môi trường.
- Cần gateway, service discovery hoặc message queue.
- Khó debug hơn khi demo.

Monolith Express + React giúp:

- Chạy nhanh trên máy sinh viên.
- Dễ deploy hơn.
- Dễ đọc code.
- Dễ giải thích trong báo cáo.
- Vẫn đủ khả năng mở rộng bằng cách tách controller/service/model rõ ràng.
