---
title: "Báo Cáo Đồ Án Tốt Nghiệp"
subtitle: "AI Stylist - Hệ thống quản lý tủ đồ cá nhân và gợi ý phối đồ thông minh"
author:
  - "Sinh viên: [Điền họ tên sinh viên]"
  - "Mã sinh viên: [Điền mã sinh viên]"
  - "Lớp/Ngành: [Điền lớp hoặc ngành học]"
  - "Giảng viên hướng dẫn: [Điền tên giảng viên hướng dẫn]"
date: "31/07/2026"
lang: vi-VN
toc: true
toc-depth: 3
numbersections: true
---

# Lời Nói Đầu

Tài liệu này được biên soạn như một bản báo cáo nền cho đồ án tốt nghiệp 8 tín chỉ của project **AI Stylist**. Nội dung được viết theo hướng học thuật nhưng vẫn bám sát mã nguồn hiện tại của hệ thống, bao gồm kiến trúc, cơ sở dữ liệu, các module chức năng, luồng xử lý, tích hợp AI, tích hợp thời tiết, phân quyền quản trị và các giới hạn kỹ thuật còn tồn tại.

Báo cáo này không thay thế phần trình bày chính thức của sinh viên trong bản nộp cuối cùng. Những thông tin như họ tên sinh viên, mã sinh viên, tên giảng viên hướng dẫn, tên trường, tên khoa, ảnh chụp giao diện minh họa và kết quả kiểm thử thực tế cần được bổ sung trước khi in hoặc xuất bản.

Tài liệu được viết bằng Markdown theo định dạng thân thiện với Pandoc. Có thể xuất sang DOCX bằng lệnh:

```bash
pandoc docs/00-bao-cao-do-an-tot-nghiep.md -o bao-cao-do-an-tot-nghiep.docx --toc --number-sections
```

# Cam Kết Phạm Vi Và Tính Chính Xác

Nội dung trong báo cáo này được tổng hợp từ cấu trúc project hiện tại, các file tài liệu trong thư mục `docs`, các route của frontend, các route/controller/service/model của backend và các chức năng đã được triển khai trong quá trình phát triển.

Báo cáo chỉ mô tả các chức năng đang tồn tại hoặc đã được thiết kế trong project. Các phần còn phụ thuộc quota hoặc tài khoản bên thứ ba, ví dụ thử đồ bằng AI provider, Gemini Image, Replicate, Hugging Face, Mirrago hoặc LightX, được mô tả đúng theo hướng tích hợp adapter và fallback hiện tại, không khẳng định hệ thống luôn tạo ảnh AI thật trong mọi trường hợp. Các khóa API, mật khẩu, token và thông tin bí mật không được đưa vào tài liệu này.

# Tóm Tắt Đề Tài

**AI Stylist** là một ứng dụng web hỗ trợ người dùng quản lý tủ đồ cá nhân, phân tích metadata quần áo bằng AI, gợi ý outfit theo hoàn cảnh, thời tiết, phong cách cá nhân, lịch sử mặc đồ và các quy tắc phối đồ thực tế. Ứng dụng hướng đến bài toán rất đời thường: người dùng có nhiều quần áo nhưng vẫn khó quyết định nên mặc gì, thiếu thông tin về món nào đã lâu chưa mặc, món nào bị trùng lặp, món nào nên mua thêm và outfit nào phù hợp với thời tiết hoặc lịch trình sắp tới.

Project được xây dựng theo kiến trúc monolith nhẹ gồm frontend React/Vite, backend Node.js/Express và cơ sở dữ liệu MongoDB thông qua Mongoose. Hệ thống không sử dụng kiến trúc microservice nặng, không dùng Redis/BullMQ, không chạy mô hình AI local lớn như CLIP, ResNet hoặc rembg mặc định trong MVP. Các tác vụ AI được tích hợp thông qua API bên ngoài và luôn có cơ chế fallback để tránh làm đứt luồng trải nghiệm khi provider bị giới hạn quota.

Các chức năng chính bao gồm:

- Xác thực, phân quyền user/admin/super admin và quản lý hồ sơ cá nhân.
- Upload tối đa 3 ảnh quần áo mỗi lượt, gọi AI phân tích metadata, cho phép người dùng chỉnh lại trước khi lưu.
- Quản lý tủ đồ với tìm kiếm, lọc, phân trang, đánh dấu yêu thích và xem chi tiết.
- Gợi ý outfit theo dịp mặc, ngữ cảnh cụ thể, thời tiết hiện tại, mùa, lịch sử mặc, hồ sơ người dùng, phong thủy cơ bản và rule engine.
- Lưu outfit, xem lịch sử outfit, ghi nhận hôm nay mặc gì và dùng dữ liệu mặc đồ để phân tích tủ.
- Wishlist gợi ý món cần mua dựa trên khoảng trống của tủ đồ.
- Lookbook để gom outfit đẹp thành album theo bối cảnh.
- Báo cáo tủ đồ tổng thể, insight cá nhân, dọn tủ thông minh, phối màu, kế hoạch outfit tương lai, packing list cho du lịch và thử đồ AI.
- Admin dashboard để theo dõi số liệu hệ thống, quản lý user và taxonomy metadata.

# Chương 1. Mở Đầu

## 1.1. Bối Cảnh Thực Tế

Trong đời sống hiện đại, nhu cầu mặc đẹp không chỉ xuất hiện trong môi trường thời trang chuyên nghiệp mà đã trở thành một nhu cầu hằng ngày. Người dùng cần lựa chọn trang phục cho nhiều hoàn cảnh khác nhau như đi học, đi làm, hẹn hò, gặp khách hàng, thể thao, du lịch, tiệc tùng hoặc các hoạt động cá nhân. Tuy nhiên, việc lựa chọn outfit phù hợp thường gặp nhiều khó khăn:

- Người dùng không nhớ rõ mình đang có những món đồ nào.
- Tủ đồ có thể nhiều nhưng thiếu cấu trúc, khó tìm kiếm và lọc theo nhu cầu.
- Người dùng dễ mua trùng các món gần giống nhau nhưng vẫn thiếu các món cơ bản.
- Trang phục được chọn đôi khi không phù hợp với thời tiết, dịp mặc hoặc phong cách cá nhân.
- Người dùng ít có dữ liệu để biết món nào mặc nhiều, món nào lâu không mặc, món nào nên loại bỏ hoặc donate.
- Khi đi du lịch, việc chuẩn bị quần áo theo số ngày và thời tiết điểm đến còn mang tính thủ công.

Các ứng dụng thời trang phổ biến thường tập trung vào mua sắm, gợi ý sản phẩm hoặc tạo ảnh thời trang. Trong khi đó, bài toán quản lý và khai thác chính tủ đồ cá nhân của người dùng vẫn còn nhiều tiềm năng. Project **AI Stylist** chọn hướng tiếp cận thực tế hơn: lấy tủ đồ mà người dùng đang có làm trung tâm, dùng AI và rule engine để hỗ trợ quyết định mặc đồ, dọn tủ và lên kế hoạch.

## 1.2. Vấn Đề Cần Giải Quyết

Đề tài tập trung giải quyết các vấn đề sau:

1. Làm thế nào để người dùng số hóa tủ đồ cá nhân một cách nhanh chóng?
2. Làm thế nào để metadata quần áo đủ rõ để có thể lọc, tìm kiếm và gợi ý?
3. Làm thế nào để outfit được gợi ý không chỉ đẹp về màu sắc mà còn hợp dịp, hợp thời tiết và hợp dữ liệu cá nhân?
4. Làm thế nào để tránh phụ thuộc hoàn toàn vào AI sinh câu trả lời, khiến gợi ý đôi khi vô lý?
5. Làm thế nào để hệ thống vẫn nhẹ, dễ chạy trên máy sinh viên, phù hợp mô hình đồ án và dễ triển khai demo?
6. Làm thế nào để mở rộng quy mô chức năng mà không biến kiến trúc thành microservice phức tạp?

## 1.3. Mục Tiêu Tổng Quát

Mục tiêu tổng quát của project là xây dựng một hệ thống web quản lý tủ đồ cá nhân có khả năng gợi ý outfit thông minh, sử dụng kiến trúc monolith nhẹ, giao diện hiện đại và các thuật toán scoring/rule engine kết hợp AI API để phục vụ người dùng trong các tình huống mặc đồ thực tế.

## 1.4. Mục Tiêu Cụ Thể

Các mục tiêu cụ thể bao gồm:

- Xây dựng hệ thống đăng ký, đăng nhập, quên mật khẩu, phân quyền user/admin/super admin.
- Xây dựng chức năng upload ảnh quần áo theo batch tối đa 3 ảnh, AI phân tích metadata và người dùng duyệt lại trước khi lưu.
- Thiết kế cơ sở dữ liệu đủ quy mô cho đồ án, gồm user, profile, wardrobe item, outfit, wear log, wishlist, lookbook, taxonomy, outfit plan, try-on session và audit log.
- Tạo module quản lý tủ đồ với lọc, tìm kiếm, phân trang, yêu thích và chi tiết item.
- Tạo module gợi ý outfit dựa trên scoring, rule engine, weather, profile, wear history, season và phong thủy.
- Tạo module kế hoạch outfit tương lai, packing list, lịch sử mặc đồ, lookbook, wishlist và báo cáo tủ đồ.
- Tạo module thử đồ AI theo kiến trúc provider adapter, có fallback khi provider bị giới hạn.
- Tạo dashboard quản trị cho admin để quan sát số liệu hệ thống và quản lý taxonomy.
- Đảm bảo giao diện tiếng Việt có dấu, nhất quán, responsive, phù hợp trải nghiệm laptop.

## 1.5. Đối Tượng Sử Dụng

Hệ thống có hai nhóm người dùng chính:

| Đối tượng | Vai trò |
| --- | --- |
| User | Quản lý tủ đồ cá nhân, upload quần áo, nhận gợi ý outfit, lưu outfit, ghi lịch mặc, tạo packing list và sử dụng các công cụ phân tích. |
| Admin/Super admin | Theo dõi hệ thống, quản lý user, quản lý taxonomy metadata, xem thống kê vận hành và hỗ trợ đổi mật khẩu cho user. |

Trong MVP hiện tại, tài khoản super admin là tài khoản quản trị cao nhất. Super admin không bị khóa, không tự hạ quyền thành user và chỉ có thể tự đổi mật khẩu cho chính mình hoặc hỗ trợ đổi mật khẩu cho user khác.

## 1.6. Phạm Vi Đề Tài

Phạm vi thực hiện của đề tài bao gồm:

- Ứng dụng web chạy trên trình duyệt, ưu tiên trải nghiệm laptop.
- Backend Node.js/Express hoạt động như một monolith.
- Cơ sở dữ liệu MongoDB thông qua Mongoose.
- Tích hợp Groq API để phân tích metadata ảnh và tạo giải thích/gợi ý bằng ngôn ngữ tự nhiên.
- Tích hợp OpenWeatherMap để lấy thời tiết hiện tại và dự báo.
- Tích hợp SMTP/Brevo cho luồng quên mật khẩu bằng mã OTP.
- Tích hợp Google Calendar bằng URL deep link, không lưu token Google và không phụ thuộc Calendar API.
- Tích hợp thử đồ AI qua adapter nhiều provider, có fallback mock/demo.

Các nội dung không nằm trong phạm vi MVP:

- Không triển khai microservice.
- Không bắt buộc chạy AI local nặng.
- Không triển khai realtime socket.
- Không dùng hàng đợi Redis/BullMQ.
- Không triển khai thương mại điện tử thật hoặc thanh toán.
- Không đảm bảo provider thử đồ miễn phí luôn hoạt động vì phụ thuộc quota bên thứ ba.

## 1.7. Phương Pháp Thực Hiện

Đề tài được thực hiện theo hướng phát triển thực nghiệm:

1. Phân tích bài toán thực tế về quản lý tủ đồ và phối đồ.
2. Xác định kiến trúc monolith nhẹ để phù hợp tài nguyên và thời gian đồ án.
3. Thiết kế cơ sở dữ liệu đủ mở rộng nhưng không quá phức tạp.
4. Phát triển từng module chức năng theo luồng người dùng thật.
5. Kết hợp rule engine và AI API để tăng độ thông minh của hệ thống.
6. Kiểm thử thủ công theo từng luồng chức năng và sửa lỗi giao diện/logic.
7. Viết tài liệu kỹ thuật chi tiết phục vụ bảo trì, demo và báo cáo đồ án.

# Chương 2. Cơ Sở Lý Thuyết Và Công Nghệ

## 2.1. Digital Wardrobe

Digital wardrobe là hướng số hóa tủ đồ cá nhân thành dữ liệu có cấu trúc. Mỗi món đồ không chỉ là một ảnh mà còn có metadata như loại đồ, màu sắc, phong cách, dịp mặc, mùa, chất liệu, độ ấm và trạng thái sử dụng. Khi tủ đồ đã được chuẩn hóa, hệ thống có thể tìm kiếm, lọc, phân tích, gợi ý phối đồ và phát hiện khoảng trống.

Trong project AI Stylist, digital wardrobe được thể hiện qua collection `WardrobeItem`. Mỗi item gồm thông tin ảnh upload, metadata AI gợi ý, metadata người dùng chỉnh sửa, trạng thái yêu thích và một số thông tin phục vụ phân tích như mùa, form, độ dài, chất liệu hoặc ngày mặc gần nhất.

## 2.2. Recommendation System Cho Outfit

Recommendation system là hệ thống đưa ra gợi ý dựa trên dữ liệu đầu vào và tiêu chí đánh giá. Với bài toán outfit, gợi ý cần xét nhiều yếu tố:

- Loại đồ: áo, quần, áo khoác, váy, giày, phụ kiện.
- Màu sắc và mức hài hòa màu.
- Dịp mặc và bối cảnh cụ thể.
- Thời tiết hiện tại hoặc dự báo.
- Mùa phù hợp của món đồ.
- Phong cách cá nhân.
- Lịch sử mặc để tránh lặp lại quá nhiều.
- Khoảng trống trong tủ đồ.

Project không phụ thuộc hoàn toàn vào AI để chọn outfit. Backend đặt scoring và rule engine trực tiếp trong `backend/src/controllers/recommendation.controller.js` để lọc, chấm điểm, xếp hạng outfit trước. AI như Groq được dùng để viết phần giải thích tự nhiên khi có API key và điều kiện phù hợp.

## 2.3. Rule Engine

Rule engine là tập hợp các quy tắc nghiệp vụ rõ ràng nhằm kiểm soát hành vi hệ thống. Trong ngữ cảnh phối đồ, rule engine giúp hạn chế các gợi ý vô lý, ví dụ:

- Trời nóng không ưu tiên áo khoác dày.
- Đi biển ưu tiên quần short, áo thoáng, màu sáng hoặc dễ chịu.
- Công sở tránh đồ quá nổi bật hoặc quá casual.
- Hẹn hò ưu tiên outfit hài hòa màu, gọn gàng.
- Trời mưa tránh giày sáng màu hoặc chất liệu dễ bẩn.
- Thể thao ưu tiên đồ thoáng, nhẹ, dễ vận động.
- Nếu tủ đồ thiếu item phù hợp, hệ thống cần nói rõ thiếu dữ liệu thay vì ép chọn outfit không hợp.

Rule engine giúp project có logic kiểm soát được, phù hợp đồ án và dễ bảo vệ trước hội đồng vì không chỉ dựa vào prompt AI.

## 2.4. AI Metadata Và AI Explanation

AI được dùng ở hai nhóm tác vụ chính:

- Phân tích ảnh quần áo để gợi ý metadata ban đầu.
- Viết lời giải thích hoặc nhận xét cho outfit, cleanup, wishlist và các phân tích thông minh.

Điểm quan trọng trong thiết kế là AI chỉ tạo bản nháp. Người dùng vẫn được chỉnh lại dropdown và input trước khi lưu vào tủ đồ. Cách này hợp lý vì AI có thể nhận diện sai loại đồ, chất liệu, dịp mặc hoặc màu sắc.

## 2.5. Weather-Aware Styling

Thời tiết ảnh hưởng trực tiếp đến quyết định mặc đồ. Hệ thống sử dụng OpenWeatherMap để lấy thời tiết tại thành phố đã chọn. Dữ liệu thời tiết được dùng cho:

- Gợi ý outfit hiện tại.
- Kế hoạch outfit tương lai.
- Packing list theo điểm đến.
- Thay đổi theme giao diện theo trạng thái thời tiết và thời điểm ngày/đêm.

Ví dụ, khi trời nóng, hệ thống ưu tiên item thoáng, ngắn, nhẹ, độ ấm thấp. Khi trời mưa, hệ thống cân nhắc áo khoác nhẹ hoặc tránh giày sáng màu. Khi trời tối, giao diện có thể chuyển sang nền tối hơn để phản ánh ngữ cảnh.

## 2.6. Phong Thủy Và Ngũ Hành Ở Mức MVP

Hệ thống có chức năng gợi ý outfit theo phong thủy ở mức nhẹ. MVP không cần lịch vạn niên đầy đủ. Hệ thống tính mệnh theo năm sinh, ánh xạ sang nhóm màu ngũ hành phù hợp và đưa yếu tố này vào scoring khi người dùng bật chế độ phong thủy.

Bản nâng cấp đã được thiết kế theo hướng tính thêm âm lịch/can chi ngày trong backend. AI chỉ nhận kết quả đã tính sẵn, không tự tính lịch âm để tránh sai lệch.

## 2.7. Kiến Trúc Monolith

Monolith là kiến trúc trong đó các module của backend cùng nằm trong một ứng dụng triển khai chung. Với đồ án này, monolith phù hợp hơn microservice vì:

- Dễ hiểu, dễ chạy, dễ demo.
- Phù hợp quy mô một nhóm hoặc một sinh viên.
- Không cần hạ tầng phức tạp như service discovery, queue, gateway.
- Vẫn có thể tách lớp rõ ràng theo route, controller, service, model.
- Dễ mở rộng về sau nếu cần tách một module lớn thành service độc lập.

Project hiện tại dùng monolith Express với thư mục `src/routes`, `src/controllers`, `src/services`, `src/models`, `src/middlewares` và `src/config`.

## 2.8. Công Nghệ Sử Dụng

| Nhóm | Công nghệ | Vai trò |
| --- | --- | --- |
| Frontend | React, Vite | Xây dựng giao diện single page application. |
| Routing frontend | react-router-dom | Điều hướng các trang như dashboard, wardrobe, outfit, try-on, admin. |
| HTTP client | axios | Gọi REST API từ frontend sang backend. |
| Icon | lucide-react | Hiển thị icon thống nhất cho nút, sidebar, card. |
| Styling | CSS, Tailwind CSS dependency | Tạo giao diện responsive, theme theo thời tiết, card, chip, form. |
| Backend | Node.js, Express | Xử lý REST API theo kiến trúc monolith. |
| Database | MongoDB, Mongoose | Lưu user, item, outfit, log, wishlist, taxonomy và các entity nghiệp vụ. |
| Auth | bcrypt, jsonwebtoken | Hash mật khẩu và xác thực JWT. |
| Upload | multer, sharp | Nhận file ảnh, xử lý ảnh cơ bản trước khi lưu/gửi provider. |
| Rate limiting | express-rate-limit | Hạn chế brute force đăng nhập, đăng ký, OTP và API nhạy cảm. |
| Email | nodemailer, SMTP/Brevo | Gửi OTP quên mật khẩu. |
| AI text/vision | Groq API | Phân tích metadata ảnh và tạo giải thích/gợi ý khi có key. |
| Weather | OpenWeatherMap | Thời tiết hiện tại và dự báo cho outfit, kế hoạch, packing. |
| Try-on | Provider adapter | Gọi Mirrago, LightX, Gemini, Hugging Face, Replicate, FAL hoặc mock fallback. |

# Chương 3. Phân Tích Yêu Cầu

## 3.1. Tác Nhân Hệ Thống

| Tác nhân | Mô tả |
| --- | --- |
| Khách chưa đăng nhập | Xem landing page, chuyển đến đăng nhập hoặc đăng ký. |
| User | Sử dụng đầy đủ chức năng cá nhân như tủ đồ, outfit, lịch mặc, lookbook, packing list. |
| Admin | Quản lý user, taxonomy, xem thống kê hệ thống. |
| Super admin | Admin cao nhất, không bị khóa hoặc hạ quyền, dùng để vận hành hệ thống. |
| AI Provider | Groq hoặc các provider thử đồ/sinh ảnh được backend gọi thông qua service. |
| Weather Provider | OpenWeatherMap cung cấp dữ liệu thời tiết. |
| Email Provider | SMTP/Brevo gửi OTP quên mật khẩu. |
| Google Calendar | Nhận dữ liệu lịch qua URL deep link, không cần OAuth trong hệ thống. |

## 3.2. Yêu Cầu Chức Năng

Hệ thống hiện được chia thành 18 nhóm chức năng chính:

| Mã | Nhóm chức năng | Mô tả ngắn |
| --- | --- | --- |
| F01 | Xác thực, tài khoản và hồ sơ | Đăng ký, đăng nhập, OTP quên mật khẩu, profile, style profile, body profile. |
| F02 | Upload và phân tích quần áo | Upload tối đa 3 ảnh, AI phân tích metadata, user duyệt lại và lưu. |
| F03 | Quản lý tủ đồ | Danh sách item, lọc, tìm kiếm, phân trang, yêu thích, chi tiết, sửa/xóa. |
| F04 | Stylist AI gợi ý outfit | Gợi ý outfit theo dịp, ngữ cảnh, thời tiết, profile, lịch sử mặc, phong thủy. |
| F05 | Lịch sử outfit | Lưu outfit đã tạo, xem lại, làm mới, đánh dấu mặc. |
| F06 | Lịch sử mặc đồ | Ghi lại ngày mặc, outfit đã mặc, điểm hài lòng, note. |
| F07 | Wishlist | Gợi ý hoặc lưu món cần mua để hoàn thiện tủ đồ. |
| F08 | Tủ đồ theo mùa | Dùng metadata mùa để ưu tiên outfit và packing list. |
| F09 | Lookbook | Tạo album outfit theo bối cảnh và xem chi tiết outfit trong album. |
| F10 | Báo cáo tủ đồ | Chấm điểm tổng thể tủ đồ và phát hiện điểm cần cải thiện. |
| F11 | Insight cá nhân | Phân tích thói quen, màu thường mặc, món thiếu, món ít dùng. |
| F12 | Kế hoạch outfit | Lên lịch outfit tương lai, dùng dự báo thời tiết, xuất Google Calendar. |
| F13 | Packing list | Gợi ý outfit theo ngày và checklist vali cho chuyến đi. |
| F14 | Chấm điểm phối màu | Chọn hai món trong tủ và chấm độ hài hòa màu sắc. |
| F15 | Dọn tủ thông minh | Phát hiện đồ trùng, đồ lệch hồ sơ, khoảng trống, đề xuất xóa/mua/sắp xếp. |
| F16 | Thử đồ AI | Chọn ảnh người và item để thử đồ qua provider adapter/fallback. |
| F17 | Admin dashboard | Thống kê hệ thống, quản lý user, taxonomy, lỗi provider. |
| F18 | Taxonomy metadata | Quản lý danh mục loại đồ, style, occasion, color family, season, fit, pattern. |

## 3.3. Yêu Cầu Phi Chức Năng

| Nhóm | Yêu cầu |
| --- | --- |
| Hiệu năng | Ứng dụng phải chạy ổn trên môi trường laptop phổ thông, không yêu cầu GPU local. |
| Bảo mật | Mật khẩu được hash bằng bcrypt, xác thực bằng JWT, có rate limiting cho endpoint nhạy cảm. |
| Dễ bảo trì | Backend tách route/controller/service/model; frontend tách page/component/context. |
| Dễ mở rộng | Có taxonomy và provider adapter để thêm danh mục hoặc provider mà không phá vỡ lõi. |
| UX | Giao diện tiếng Việt có dấu, layout phù hợp laptop, giảm thao tác cuộn không cần thiết. |
| Khả dụng | Khi AI provider lỗi hoặc quota hết, hệ thống có thông báo và fallback thay vì crash. |
| Tính giải thích | Outfit gợi ý phải có lý do thuyết phục, nêu rõ yếu tố dịp, thời tiết, phong cách, phong thủy nếu bật. |
| Tính nhất quán | Mã dữ liệu có thể dùng code ổn định, nhưng giao diện cần hiển thị label tiếng Việt rõ ràng. |

## 3.4. Ràng Buộc Thiết Kế

Các ràng buộc quan trọng:

- Ưu tiên web nhẹ, nhiều chức năng, tránh kiến trúc nặng.
- Không đưa secret vào frontend hoặc tài liệu public.
- Không để AI tự quyết định hoàn toàn những tình huống có rule rõ ràng.
- Dữ liệu tiếng Việt hiển thị phải có dấu, hạn chế lẫn tiếng Anh trên UI.
- Nếu dùng API thử đồ miễn phí thì phải chấp nhận giới hạn quota và độ ổn định.
- Chức năng Google Calendar chỉ chuyển tiếp dữ liệu, không cần lưu token hoặc xin quyền Calendar.

# Chương 4. Thiết Kế Kiến Trúc

## 4.1. Tổng Quan Kiến Trúc

Hệ thống được thiết kế theo mô hình client-server monolith:

- **Frontend**: React/Vite chạy trên trình duyệt, chịu trách nhiệm giao diện, điều hướng, gọi API, quản lý auth state, i18n và weather theme.
- **Backend**: Node.js/Express xử lý API, xác thực, phân quyền, upload, business logic, AI integration, weather integration và database access.
- **Database**: MongoDB lưu dữ liệu chính.
- **Provider bên ngoài**: Groq, OpenWeatherMap, SMTP/Brevo, Google Calendar deep link và các try-on provider.

```plantuml
@startuml
title Kiến trúc tổng quan AI Stylist

actor User
actor Admin

rectangle "Frontend React/Vite" {
  component "Pages" as FEPages
  component "Components" as FEComponents
  component "AuthContext" as AuthCtx
  component "WeatherContext" as WeatherCtx
  component "I18nContext" as I18nCtx
}

rectangle "Backend Node.js/Express Monolith" {
  component "Routes" as Routes
  component "Controllers" as Controllers
  component "Services" as Services
  component "Middlewares" as Middlewares
  component "Mongoose Models" as Models
}

database "MongoDB" as Mongo
cloud "Groq API" as Groq
cloud "OpenWeatherMap" as Weather
cloud "SMTP/Brevo" as Email
cloud "Try-on Providers" as Tryon
cloud "Google Calendar URL" as Calendar

User --> FEPages
Admin --> FEPages
FEPages --> Routes : REST API
AuthCtx --> Routes : JWT
WeatherCtx --> Routes : Weather API
Routes --> Middlewares
Routes --> Controllers
Controllers --> Services
Controllers --> Models
Services --> Models
Models --> Mongo
Services --> Groq
Services --> Weather
Services --> Email
Services --> Tryon
FEPages --> Calendar : mở link tạo sự kiện
@enduml
```

## 4.2. Kiến Trúc Backend

Backend nằm trong thư mục `backend`. Điểm khởi động là `backend/server.js`. Ứng dụng sử dụng Express, kết nối MongoDB thông qua `src/config/db.js`, bật CORS, JSON parser, static upload folder và đăng ký các route API.

Cấu trúc backend chính:

| Thư mục | Vai trò |
| --- | --- |
| `src/routes` | Khai báo endpoint REST và middleware auth/admin. |
| `src/controllers` | Nhận request, kiểm tra input, gọi service/model, trả response. |
| `src/services` | Chứa logic nghiệp vụ, AI provider, weather, scoring, mail. |
| `src/models` | Mongoose schema cho dữ liệu hệ thống. |
| `src/middlewares` | JWT auth, admin guard, rate limit. |
| `src/config` | Kết nối database và cấu hình hạ tầng. |

Thiết kế này giúp route mỏng hơn, controller rõ nhiệm vụ hơn và logic phức tạp được gom vào service.

## 4.3. Kiến Trúc Frontend

Frontend nằm trong thư mục `frontend`. Điểm vào là `src/main.jsx`, component chính là `src/App.jsx`. Ứng dụng dùng `react-router-dom` để khai báo route:

- `/` landing page.
- `/login` đăng nhập/đăng ký/quên mật khẩu.
- `/dashboard` tổng quan.
- `/wardrobe` tủ đồ.
- `/add-item` thêm đồ.
- `/recommendation` Stylist AI.
- `/outfit-plans` kế hoạch outfit.
- `/packing-list` hành lý.
- `/wear-history` lịch mặc.
- `/wishlist` cần mua.
- `/lookbook` bộ sưu tập outfit.
- `/wardrobe-report` báo cáo tủ đồ.
- `/insights` insight cá nhân.
- `/outfit-history` lịch sử outfit.
- `/try-on` thử đồ.
- `/color-harmony` phối màu.
- `/cleanup` dọn tủ.
- `/admin` quản trị.

Các context chính:

| Context | Vai trò |
| --- | --- |
| `AuthContext.jsx` | Lưu trạng thái đăng nhập, token, user, login/logout. |
| `WeatherContext.jsx` | Lấy thời tiết, lưu thành phố, xác định weather theme. |
| `I18nContext.jsx` | Quản lý ngôn ngữ giao diện, hiện tại ưu tiên tiếng Việt và tiếng Anh. |

## 4.4. Luồng Request Chung

```plantuml
@startuml
title Luồng request có xác thực

actor User
participant "React Page" as Page
participant "Axios" as Axios
participant "Express Route" as Route
participant "requireAuth" as Auth
participant "Controller" as Controller
participant "Service/Model" as Service
database "MongoDB" as DB

User -> Page : thao tác trên UI
Page -> Axios : gửi request kèm JWT
Axios -> Route : HTTP REST
Route -> Auth : kiểm tra Bearer token
Auth -> Route : gắn req.user
Route -> Controller : chuyển request hợp lệ
Controller -> Service : xử lý nghiệp vụ
Service -> DB : đọc/ghi dữ liệu
DB --> Service : kết quả
Service --> Controller : dữ liệu nghiệp vụ
Controller --> Axios : JSON response
Axios --> Page : cập nhật state/UI
Page --> User : hiển thị kết quả
@enduml
```

## 4.5. Lý Do Không Chọn Microservice

Microservice chỉ phù hợp khi hệ thống có đội ngũ lớn, lưu lượng cao, nhiều domain độc lập và yêu cầu triển khai tách biệt. Với đồ án này, microservice có thể tạo ra độ phức tạp không cần thiết:

- Phải quản lý nhiều service và port.
- Phải xử lý auth giữa service.
- Phải có queue hoặc event bus nếu tách AI/background job.
- Khó demo ổn định trên laptop sinh viên.
- Dễ làm tài liệu và code bị rời rạc.

Monolith hiện tại vẫn đủ chuẩn nếu tổ chức code sạch:

- Route không chứa quá nhiều logic.
- Controller xử lý request/response.
- Service chứa nghiệp vụ.
- Model chịu trách nhiệm schema.
- Middleware xử lý auth, admin, rate limit.

# Chương 5. Thiết Kế Cơ Sở Dữ Liệu

## 5.1. Tổng Quan Dữ Liệu

Cơ sở dữ liệu MongoDB được thiết kế theo hướng tài liệu, phù hợp với dữ liệu người dùng, item thời trang, outfit và log hoạt động. Các collection chính được ánh xạ từ Mongoose model trong `backend/src/models`.

| Collection/Model | Vai trò |
| --- | --- |
| `User` | Tài khoản, email, mật khẩu hash, role, trạng thái, thông tin reset OTP. |
| `StyleProfile` | Sở thích phong cách, màu yêu thích, dịp thường mặc, ghi chú style. |
| `BodyProfile` | Chiều cao, cân nặng, dáng người, fit yêu thích, ghi chú thoải mái. |
| `WardrobeItem` | Món đồ trong tủ, ảnh, dHash ảnh local, metadata, màu, mùa, yêu thích, ngày mặc gần nhất. |
| `Outfit` | Outfit đã tạo/lưu, danh sách item, điểm, lý do, dịp, weather snapshot. |
| `WearLog` | Lịch sử mặc outfit hoặc item theo ngày, dịp, điểm hài lòng, ghi chú. |
| `RecommendationFeedback` | Phản hồi hợp gu/chưa hợp, đánh giá sao hoặc thay món để tổng hợp gu cá nhân. |
| `WishlistItem` | Món cần mua hoặc gợi ý mua, trạng thái, ưu tiên, lý do. |
| `LookbookCollection` | Album outfit theo bối cảnh như đi học, đi làm, hẹn hò. |
| `OutfitPlan` | Kế hoạch outfit tương lai, ngày giờ, forecast, countdown, calendar link. |
| `TryOnSession` | Lịch sử phiên thử đồ, provider, input item, trạng thái, kết quả. |
| `Taxonomy` | Danh mục metadata dùng cho dropdown, filter, rule và admin. |
| `AuditLog` | Nhật ký thao tác quản trị hoặc sự kiện quan trọng. |

## 5.2. Nguyên Tắc Thiết Kế CSDL

Các nguyên tắc chính:

- Mỗi user sở hữu dữ liệu cá nhân của mình, các query cần lọc theo `user`.
- Metadata dùng code ổn định để backend xử lý, frontend dùng label tiếng Việt để hiển thị.
- Outfit lưu snapshot điểm và lý do để xem lại không bị thay đổi khi rule thay đổi.
- Wear log tách riêng để thống kê lịch sử mặc mà không làm phình item.
- Wishlist tách riêng để quản lý vòng đời món cần mua: đang cần mua, đã mua, đã bỏ qua.
- Taxonomy tách riêng để admin có thể quản lý danh mục mà không sửa code.
- Try-on session tách riêng vì provider có thể lỗi, đang xử lý hoặc fallback.

## 5.3. Quan Hệ Dữ Liệu

```plantuml
@startuml
title Quan hệ dữ liệu chính

entity User {
  * _id
  --
  email
  passwordHash
  name
  role
  status
}

entity StyleProfile {
  * _id
  --
  user
  preferredStyles
  preferredColors
  commonOccasions
}

entity BodyProfile {
  * _id
  --
  user
  height
  weight
  bodyShape
  preferredFit
}

entity WardrobeItem {
  * _id
  --
  user
  imageUrl
  category
  style
  occasion
  colorFamily
  season
  favorite
  lastWornDate
}

entity Outfit {
  * _id
  --
  user
  itemIds
  occasion
  score
  explanation
}

entity WearLog {
  * _id
  --
  user
  outfit
  items
  wornAt
  rating
}

entity WishlistItem {
  * _id
  --
  user
  title
  category
  colorFamily
  priority
  status
}

entity LookbookCollection {
  * _id
  --
  user
  name
  description
  outfitIds
}

entity OutfitPlan {
  * _id
  --
  user
  title
  targetDate
  occasion
  weatherSnapshot
  outfit
}

entity TryOnSession {
  * _id
  --
  user
  provider
  personImage
  garmentItems
  resultImage
}

User ||--o{ WardrobeItem
User ||--o{ Outfit
User ||--o{ WearLog
User ||--o{ WishlistItem
User ||--o{ LookbookCollection
User ||--o{ OutfitPlan
User ||--o{ TryOnSession
User ||--|| StyleProfile
User ||--|| BodyProfile
Outfit }o--o{ WardrobeItem
WearLog }o--o{ WardrobeItem
LookbookCollection }o--o{ Outfit
@enduml
```

## 5.4. Lý Do Cần Nhiều Collection

Ở giai đoạn đầu, project có thể chỉ cần user và wardrobe item. Tuy nhiên với đồ án 8 tín chỉ, dữ liệu như vậy chưa thể hiện rõ quy mô hệ thống. Các chức năng nâng cao cần dữ liệu riêng:

- Gợi ý outfit cần outfit history, weather snapshot và scoring.
- Dọn tủ cần wear log và duplicate analysis.
- Packing list cần kế hoạch chuyến đi, ngày đi, điểm đến, forecast.
- Lookbook cần album và danh sách outfit.
- Admin cần thống kê user, item, AI usage và provider error.
- Wishlist cần vòng đời món cần mua.
- Profile/body cần cá nhân hóa gợi ý.

Thiết kế nhiều collection giúp hệ thống có chiều sâu nhưng vẫn không quá nặng, vì mọi collection đều phục vụ chức năng cụ thể.

# Chương 6. Thiết Kế Và Cài Đặt Chức Năng

## 6.1. Xác Thực, Tài Khoản Và Hồ Sơ

### 6.1.1. Mục Đích

Module này đảm bảo mỗi user có tài khoản riêng, dữ liệu riêng và luồng khôi phục mật khẩu hợp lý. Hồ sơ người dùng được dùng để cá nhân hóa gợi ý outfit.

### 6.1.2. Chức Năng Chính

- Đăng ký tài khoản.
- Đăng nhập bằng email/mật khẩu.
- Lưu JWT để gọi API.
- Quên mật khẩu bằng OTP gửi email.
- Cập nhật profile cá nhân.
- Cập nhật style profile.
- Cập nhật body profile.
- Phân quyền user/admin/super admin.

### 6.1.3. File Liên Quan

| Layer | File |
| --- | --- |
| Frontend | `frontend/src/pages/Login.jsx`, `frontend/src/pages/Profile.jsx`, `frontend/src/context/AuthContext.jsx` |
| Backend route | `backend/src/routes/auth.routes.js`, `backend/src/routes/profile.routes.js` |
| Backend controller | `backend/src/controllers/auth.controller.js`, `backend/src/controllers/profile.controller.js` |
| Middleware | `backend/src/middlewares/authMiddleware.js`, `backend/src/middlewares/rateLimiters.js` |
| Model | `backend/src/models/User.js`, `backend/src/models/StyleProfile.js`, `backend/src/models/BodyProfile.js` |
| Service | `backend/src/services/mail.service.js` |

### 6.1.4. Luồng Quên Mật Khẩu

```plantuml
@startuml
title Luồng quên mật khẩu bằng OTP

actor User
participant "Login Page" as Login
participant "Auth Route" as Route
participant "Auth Controller" as Controller
participant "Mail Service" as Mail
database "MongoDB/User" as UserDB
cloud "SMTP/Brevo" as Brevo

User -> Login : nhập email quên mật khẩu
Login -> Route : POST /api/auth/forgot-password
Route -> Controller : kiểm tra rate limit
Controller -> UserDB : tìm user theo email
Controller -> UserDB : lưu OTP hash/thời hạn
Controller -> Mail : gửi OTP
Mail -> Brevo : SMTP send
Brevo --> Mail : trạng thái gửi
Controller --> Login : thông báo nếu email hợp lệ
User -> Login : nhập OTP và mật khẩu mới
Login -> Route : POST /api/auth/reset-password
Controller -> UserDB : kiểm tra OTP và hạn dùng
Controller -> UserDB : hash mật khẩu mới
Controller --> Login : reset thành công
@enduml
```

### 6.1.5. Nhận Xét Thiết Kế

Thiết kế OTP qua email phù hợp với đồ án vì đủ thực tế nhưng không quá phức tạp. Hệ thống không hiển thị OTP ra frontend, tránh lỗi bảo mật rõ ràng khi giảng viên kiểm tra code. Nếu người dùng đăng ký bằng email giả, tài khoản vẫn có thể tồn tại trong MVP, nhưng khi quên mật khẩu thì không nhận được OTP, đúng với hành vi thực tế của hệ thống email.

## 6.2. Upload Và Phân Tích Quần Áo

### 6.2.1. Mục Đích

Module upload giúp người dùng nhanh chóng đưa quần áo vào hệ thống. AI phân tích ảnh để tạo metadata nháp, sau đó người dùng chỉnh lại nếu AI nhận diện chưa đúng.

### 6.2.2. Luồng Nghiệp Vụ

1. Người dùng vào trang thêm đồ.
2. Chọn ảnh từ thư viện hoặc chụp ảnh.
3. Hệ thống giới hạn tối đa 3 ảnh mỗi lượt.
4. Backend nhận ảnh, lưu file và gọi AI phân tích metadata.
5. Frontend hiển thị từng item ở trạng thái chờ duyệt.
6. Người dùng chỉnh dropdown/input: loại đồ, style, dịp, màu, mùa, form, độ dài, chất liệu, màu chính, độ ấm.
7. Người dùng lưu từng món vào tủ đồ.

### 6.2.3. File Liên Quan

| Layer | File |
| --- | --- |
| Frontend | `frontend/src/pages/AddItem.jsx`, `frontend/src/components/UploadBox.jsx`, `frontend/src/utils/metadataLabels.js` |
| Backend route | `backend/src/routes/upload.routes.js` |
| Backend controller | `backend/src/controllers/upload.controller.js` |
| Service | `backend/src/services/groqClient.js` |
| Model | `backend/src/models/WardrobeItem.js`, `backend/src/models/Taxonomy.js` |

### 6.2.4. Luồng Upload

```plantuml
@startuml
title Upload và phân tích metadata quần áo

actor User
participant "AddItem Page" as Add
participant "Upload Controller" as Upload
participant "Groq Client" as Groq
database "WardrobeItem" as Wardrobe

User -> Add : chọn tối đa 3 ảnh
Add -> Upload : gửi multipart/form-data
Upload -> Upload : lưu ảnh vào uploads
Upload -> Groq : gửi ảnh để phân tích metadata
Groq --> Upload : metadata nháp hoặc fallback
Upload --> Add : trả danh sách item nháp
User -> Add : chỉnh metadata
Add -> Upload : lưu item đã duyệt
Upload -> Wardrobe : tạo WardrobeItem
Wardrobe --> Upload : item đã lưu
Upload --> Add : lưu thành công
@enduml
```

### 6.2.5. Nhận Xét Thiết Kế

Việc để AI phân tích trước nhưng user duyệt sau là điểm quan trọng. Nó tránh tình trạng dữ liệu bẩn trong database do AI đoán sai. Metadata càng sạch thì các module sau như gợi ý outfit, packing list, dọn tủ, báo cáo và insight càng chính xác.

## 6.3. Quản Lý Tủ Đồ

Trang tủ đồ cho phép user xem tất cả item đã lưu, lọc theo category/style/occasion/color, tìm kiếm, đánh dấu yêu thích, xem chi tiết, sửa và xóa. Hệ thống có phân trang để tránh danh sách quá dài làm UI nặng. Đây là module nền tảng vì hầu hết chức năng thông minh đều sử dụng dữ liệu từ tủ đồ.

File liên quan:

- `frontend/src/pages/Wardrobe.jsx`
- `frontend/src/components/FloatingAddButton.jsx`
- `backend/src/routes/wardrobe.routes.js`
- `backend/src/controllers/wardrobe.controller.js`
- `backend/src/models/WardrobeItem.js`

## 6.4. Stylist AI Gợi Ý Outfit

Module Stylist AI là chức năng trung tâm. User chọn dịp nhanh bằng chip hoặc nhập ngữ cảnh cụ thể như “đi đá bóng”, “tiệc công ty”, “đi họp lớp”, “đi phỏng vấn”. Hệ thống kết hợp rule engine, scoring, weather, profile, season, wear history và phong thủy nếu bật.

Các tiêu chí chấm điểm gồm:

- Điểm màu sắc.
- Điểm dịp mặc.
- Điểm thời tiết.
- Điểm độ mới/lịch sử mặc.
- Điểm phong thủy nếu bật.
- Điểm rule penalty nếu outfit vi phạm nguyên tắc.

Sau khi người dùng phản hồi hợp gu/chưa hợp hoặc đánh giá 1–5 sao, `personalization.service.js` tổng hợp `RecommendationFeedback`, WearLog có rating, món yêu thích và StyleProfile để tính affinity theo style, màu, fit, category, mùa và dịp. Lớp cá nhân hóa chỉ điều chỉnh điểm candidate trong khoảng -18 đến 18, không thay thế các rule cứng về thời tiết và ngữ cảnh. Thao tác đổi món cũng được ghi nhận như phản hồi nhẹ để cải thiện gợi ý sau.

Nếu tủ đồ thiếu item phù hợp, hệ thống cần giải thích rõ thay vì cố gợi ý một outfit không đúng ngữ cảnh.

File liên quan:

- `frontend/src/pages/Recommendation.jsx`
- `backend/src/routes/recommendation.routes.js`
- `backend/src/controllers/recommendation.controller.js`
- `backend/src/services/fengShui.service.js`
- `backend/src/services/weatherClient.js`
- `backend/src/services/groqClient.js`

```plantuml
@startuml
title Gợi ý outfit theo ngữ cảnh

actor User
participant "Recommendation Page" as Page
participant "Recommendation Controller" as Controller
participant "Weather Client" as Weather
participant "FengShui Service" as Feng
participant "Groq Client" as Groq
database "MongoDB" as DB

User -> Page : chọn chip hoặc nhập ngữ cảnh
Page -> Controller : POST /api/recommendation/generate
Controller -> DB : lấy wardrobe/profile/wear history/feedback
Controller -> Weather : lấy thời tiết hiện tại
Controller -> Feng : tính mệnh/màu nếu bật phong thủy
Controller -> Controller : scoring + rule engine + điều chỉnh gu (-18..18)
Controller -> Groq : viết giải thích nếu có key
Groq --> Controller : lời giải thích
Controller --> Page : kết quả gợi ý
Page --> User : hiển thị outfit và lý do
@enduml
```

## 6.5. Lịch Sử Outfit

Lịch sử outfit lưu lại các outfit đã tạo hoặc được user lưu. Chức năng này giúp user xem lại những bộ đồ đã từng được gợi ý, đánh dấu yêu thích hoặc dùng lại cho lookbook/lịch mặc. Lưu outfit cũng tạo dữ liệu cho admin thống kê số outfit đã tạo.

File liên quan:

- `frontend/src/pages/OutfitHistory.jsx`
- `backend/src/routes/recommendation.routes.js`
- `backend/src/controllers/recommendation.controller.js`
- `backend/src/models/Outfit.js`

## 6.6. Lịch Sử Mặc Đồ

Lịch sử mặc đồ ghi nhận outfit hoặc item đã mặc trong một ngày cụ thể. User có thể chọn ngày, dịp, điểm đánh giá, note và item/outfit đã mặc. Dữ liệu này phục vụ:

- Biết món nào mặc nhiều.
- Biết món nào lâu chưa mặc.
- Tăng độ chính xác của dọn tủ thông minh.
- Giảm gợi ý lặp lại cùng một outfit.
- Tạo insight cá nhân.

File liên quan:

- `frontend/src/pages/WearHistory.jsx`
- `backend/src/routes/wearlog.routes.js`
- `backend/src/controllers/wearlog.controller.js`
- `backend/src/models/WearLog.js`
- `backend/src/models/WardrobeItem.js`

## 6.7. Wishlist - Danh Sách Cần Mua

Wishlist lưu các món nên mua để hoàn thiện tủ đồ. Nguồn dữ liệu có thể đến từ:

- Gợi ý khoảng trống trong tủ đồ.
- Dọn tủ thông minh.
- Báo cáo tủ đồ.
- User tự thêm thủ công nếu muốn.

Trong trải nghiệm sản phẩm, hướng chính là để hệ thống gợi ý món cần mua, ví dụ “giày sneaker trắng”, “áo polo trắng”, “quần tây đen”. User có thể đánh dấu đã mua hoặc bỏ qua.

File liên quan:

- `frontend/src/pages/Wishlist.jsx`
- `backend/src/routes/wishlist.routes.js`
- `backend/src/controllers/wishlist.controller.js`
- `backend/src/models/WishlistItem.js`

## 6.8. Tủ Đồ Theo Mùa

Tủ đồ theo mùa không phải một trang riêng độc lập mà là metadata xuyên suốt hệ thống. Mỗi item có trường mùa như hè, mưa, lạnh hoặc bốn mùa. Dữ liệu này được dùng trong:

- Gợi ý outfit theo thời tiết.
- Packing list theo điểm đến.
- Dọn tủ và báo cáo.
- Insight cá nhân.

Thiết kế này nhẹ nhưng làm hệ thống thông minh hơn, vì trang phục không chỉ được chọn theo màu hoặc dịp mà còn theo mùa và nhiệt độ.

## 6.9. Lookbook

Lookbook cho phép user gom các outfit đẹp vào album theo bối cảnh như đi học, đi làm, đi chơi, hẹn hò hoặc du lịch. Album card chỉ nên hiển thị 1-2 ảnh đại diện để giao diện gọn. Khi bấm vào album, user xem chi tiết tất cả outfit thuộc album đó.

File liên quan:

- `frontend/src/pages/Lookbook.jsx`
- `backend/src/routes/lookbook.routes.js`
- `backend/src/controllers/lookbook.controller.js`
- `backend/src/models/LookbookCollection.js`
- `backend/src/models/Outfit.js`

## 6.10. Báo Cáo Tủ Đồ Tổng Thể

Báo cáo tủ đồ giúp user hiểu chất lượng tủ đồ chứ không chỉ xem số lượng item. Các nhóm điểm:

- Độ đa dạng màu.
- Độ cân bằng áo/quần/giày/áo khoác.
- Độ phù hợp phong cách cá nhân.
- Độ sẵn sàng theo thời tiết.
- Độ trùng lặp.

Kết quả hiển thị dưới dạng báo cáo và gợi ý cải thiện. Đây là chức năng làm project có cảm giác “hệ thống thông minh” rõ ràng hơn.

File liên quan:

- `frontend/src/pages/WardrobeReport.jsx`
- `backend/src/routes/insight.routes.js`
- `backend/src/controllers/insight.controller.js`
- `backend/src/models/WardrobeItem.js`
- `backend/src/models/WearLog.js`

## 6.11. Insight Cá Nhân

Insight cá nhân phân tích thói quen và trạng thái tủ đồ của user. Ví dụ:

- User mặc màu trung tính nhiều nhất.
- Tủ đồ thiếu giày.
- User hay dùng phong cách tối giản.
- Một phần tủ đồ chưa từng được dùng.
- Tuần này nên thử outfit sáng màu hơn.

Module này dùng dữ liệu từ wardrobe, wear log, wishlist và profile. Khác với báo cáo tổng thể thiên về điểm số, insight thiên về nhận xét hành vi và khuyến nghị cá nhân.

File liên quan:

- `frontend/src/pages/Insight.jsx`
- `backend/src/routes/insight.routes.js`
- `backend/src/controllers/insight.controller.js`

## 6.12. Kế Hoạch Outfit

Kế hoạch outfit cho phép user chọn ngày giờ trong tương lai, dịp mặc và ngữ cảnh. Hệ thống dùng dự báo thời tiết tại thời điểm đích để tạo outfit. Khi mở lại trang, kế hoạch có thể được cập nhật nếu dữ liệu dự báo đã quá cũ.

Chức năng Google Calendar hoạt động bằng URL chuyển tiếp:

- Backend/frontend tạo link với tiêu đề, thời gian, mô tả.
- User bấm nút Google Calendar.
- Trình duyệt mở trang tạo sự kiện Google Calendar.
- User tự chỉnh và lưu trong tài khoản Google của họ.

Hệ thống không lưu token Google, không cần OAuth Calendar API và không tự gửi notification. Việc nhắc lịch do Google Calendar xử lý.

File liên quan:

- `frontend/src/pages/OutfitPlanner.jsx`
- `backend/src/routes/recommendation.routes.js`
- `backend/src/controllers/outfitPlan.controller.js`
- `backend/src/models/OutfitPlan.js`
- `backend/src/services/weatherClient.js`
- `backend/src/controllers/recommendation.controller.js`

```plantuml
@startuml
title Tạo kế hoạch outfit và đẩy sang Google Calendar

actor User
participant "OutfitPlanner Page" as Page
participant "OutfitPlan Controller" as Controller
participant "Weather Client" as Weather
participant "Recommendation Controller" as Reco
database "OutfitPlan" as PlanDB
cloud "Google Calendar" as Calendar

User -> Page : nhập tên kế hoạch, ngày giờ, dịp
Page -> Controller : POST /api/recommendation/plans
Controller -> Weather : lấy forecast gần ngày đích
Controller -> Reco : chọn outfit phù hợp
Reco --> Controller : outfit + lý do
Controller -> PlanDB : lưu kế hoạch
Controller --> Page : kế hoạch + link calendar
User -> Page : bấm Google Calendar
Page -> Calendar : mở URL tạo sự kiện
@enduml
```

## 6.13. Packing List - Kế Hoạch Hành Lý

Packing list hỗ trợ user chuẩn bị vali khi đi du lịch hoặc công tác. User nhập điểm đến, số ngày, ngày bắt đầu và loại chuyến đi. Hệ thống lấy dự báo thời tiết, chọn outfit theo từng ngày và tạo checklist các nhóm cần mang.

Điểm đến có dropdown cho thành phố phổ biến và ô nhập custom cho điểm đến khác. Hai cách nhập này cần loại trừ nhau để tránh mâu thuẫn.

File liên quan:

- `frontend/src/pages/PackingList.jsx`
- `backend/src/routes/packing.routes.js`
- `backend/src/controllers/packing.controller.js`
- `backend/src/services/weatherClient.js`
- `backend/src/services/colorTheory.js`

## 6.14. Chấm Điểm Phối Màu

Chức năng phối màu cho phép user chọn hai món trong tủ bằng giao diện ảnh. Backend tính điểm hài hòa màu dựa trên màu chính và color family. Kết quả nên hiển thị trực tiếp trong modal hoặc vùng nổi bật, tránh bắt user cuộn quá nhiều.

File liên quan:

- `frontend/src/pages/ColorHarmony.jsx`
- `backend/src/routes/color.routes.js`
- `backend/src/controllers/color.controller.js`
- `backend/src/services/colorTheory.js`

## 6.15. Dọn Tủ Thông Minh

Dọn tủ thông minh giúp user phát hiện:

- Nhóm đồ tương tự hoặc trùng màu/style/category.
- Món không phù hợp hồ sơ cá nhân.
- Món lâu chưa mặc.
- Khoảng trống cần bổ sung.

Ngoài metadata, backend tạo dHash 64-bit cho ảnh local để phát hiện ảnh gần trùng. Quá trình so sánh chỉ được áp dụng cho các item cùng loại, cùng vai trò độ dài và mùa; ngưỡng Hamming là 4, hoặc 1 khi khác nhóm màu. Kết quả là cảnh báo để người dùng đối chiếu, không phải cơ chế tự động xóa item. Trong theme tối theo thời tiết, card Dọn tủ dùng nền sáng và chữ tương phản để thông tin vẫn dễ đọc.

User có thể chọn một hoặc nhiều item trong nhóm gợi ý và xác nhận xóa bằng dialog. Chức năng có thể chạy rule nhanh hoặc gọi AI phân tích sâu hơn khi provider hoạt động.

File liên quan:

- `frontend/src/pages/WardrobeCleanup.jsx`
- `backend/src/routes/cleanup.routes.js`
- `backend/src/controllers/cleanup.controller.js`
- `backend/src/services/groqClient.js`
- `backend/src/services/imageHash.service.js`
- `backend/src/models/WardrobeItem.js`

## 6.16. Thử Đồ AI

Thử đồ AI cho phép user upload ảnh người và chọn tối đa một món phần trên cùng một quần. Hệ thống phải hiểu đúng loại item bất kể user chọn quần trước hay áo trước. Khi xử lý, backend luôn sắp xếp đúng thứ tự nghiệp vụ: phần trên trước, phần dưới sau.

Provider thử đồ được thiết kế theo adapter:

- Mirrago.
- LightX.
- Gemini Image.
- Hugging Face IDM-VTON/CatVTON.
- Replicate.
- FAL.
- Mock/demo fallback.

Do provider miễn phí có thể lỗi quota, hệ thống hiển thị thông báo rõ và fallback để giữ luồng demo ổn định.

File liên quan:

- `frontend/src/pages/VirtualTryOn.jsx`
- `backend/src/routes/tryon.routes.js`
- `backend/src/controllers/tryon.controller.js`
- `backend/src/services/tryOnProvider.js`
- `backend/src/models/TryOnSession.js`

```plantuml
@startuml
title Thử đồ AI theo adapter provider

actor User
participant "VirtualTryOn Page" as Page
participant "TryOn Controller" as Controller
participant "TryOn Provider Service" as Provider
database "TryOnSession" as SessionDB
cloud "Provider AI" as AI

User -> Page : chọn ảnh người + áo/quần
Page -> Controller : POST /api/try-on
Controller -> Controller : phân loại upper/lower
Controller -> Provider : thử provider ưu tiên
Provider -> AI : gọi API thử đồ
AI --> Provider : ảnh kết quả hoặc lỗi
alt Provider thành công
  Provider --> Controller : result image
else Provider lỗi/quota
  Provider --> Controller : fallback mock/demo
end
Controller -> SessionDB : lưu phiên thử đồ
Controller --> Page : kết quả + provider/status
Page --> User : hiển thị ảnh thử đồ
@enduml
```

## 6.17. Admin Dashboard

Admin dashboard phục vụ quản trị hệ thống. Các thông tin chính:

- Tổng user, user active, user bị khóa, số admin.
- Số món đã upload.
- Số lượt AI phân tích.
- Số outfit đã tạo.
- Số lịch mặc.
- Số wishlist.
- Lỗi AI/provider.
- Top category/style/occasion/provider.
- Quản lý user: khóa, mở khóa, lên admin, hạ quyền user, đổi mật khẩu.
- Quản lý taxonomy: category, style, occasion, color family, season, fit, pattern.

Admin còn có màn hình kiểm tra trạng thái dịch vụ. Endpoint `GET /api/admin/service-status` ping MongoDB, gọi `models.list` theo từng Groq key và kiểm tra sự hiện diện cấu hình LightX, OpenWeather, SMTP. API chỉ trả trạng thái, model và số key phản hồi, không trả khóa bí mật; kết quả cache 45 giây và có thể yêu cầu kiểm tra lại ngay.

Super admin được bảo vệ đặc biệt: không bị khóa, không bị hạ quyền và không tự khóa chính mình.

File liên quan:

- `frontend/src/pages/AdminDashboard.jsx`
- `backend/src/routes/admin.routes.js`
- `backend/src/controllers/admin.controller.js`
- `backend/src/services/serviceStatus.service.js`
- `backend/src/middlewares/authMiddleware.js`
- `backend/src/models/User.js`
- `backend/src/models/Taxonomy.js`
- `backend/src/models/AuditLog.js`

## 6.18. Taxonomy Metadata

Taxonomy là lớp danh mục dùng chung cho metadata. Thay vì hard-code toàn bộ lựa chọn vào frontend, admin có thể quản lý danh mục:

- Loại đồ.
- Phong cách.
- Dịp mặc.
- Nhóm màu.
- Mùa.
- Form dáng.
- Họa tiết.

Thiết kế taxonomy giúp hệ thống dễ mở rộng về sau, đồng thời giữ code ổn định vì backend dùng mã dữ liệu còn frontend hiển thị label tiếng Việt.

# Chương 7. Tích Hợp AI, Weather Và Provider Bên Ngoài

## 7.1. Groq API

Groq được dùng cho các tác vụ ngôn ngữ và phân tích ảnh nếu model/provider hỗ trợ input tương ứng trong cấu hình hiện tại. Các tác vụ chính:

- Gợi ý metadata ảnh quần áo.
- Viết lời giải thích outfit.
- Hỗ trợ dọn tủ thông minh.
- Viết lý do wishlist hoặc insight trong một số luồng.

Để tránh limit, backend có thể xoay vòng nhiều key nếu được cấu hình. Khi key lỗi hoặc quota hết, hệ thống fallback sang rule/scoring cơ bản và hiển thị thông báo phù hợp.

## 7.2. OpenWeatherMap

OpenWeatherMap được dùng cho:

- Thời tiết hiện tại trên navbar.
- Weather theme.
- Outfit recommendation.
- Outfit plan.
- Packing list.

Thành phố mặc định người dùng đang dùng trong quá trình phát triển là Quy Nhơn/Bình Định, nhưng UI có dropdown một số địa điểm khác như Đà Nẵng, Nha Trang, TP.HCM, Hà Nội, Đà Lạt. Với điểm đến custom, hệ thống cần truyền tên phù hợp cho API để tránh sai vị trí.

## 7.3. Brevo SMTP

Brevo SMTP được dùng để gửi OTP quên mật khẩu. Backend dùng Nodemailer để gửi email. Đây là lựa chọn phù hợp đồ án vì:

- Có free tier đủ dùng cho demo.
- Không cần cấu hình Gmail App Password phức tạp.
- Tách secret vào `.env`.
- Hoạt động như SMTP tiêu chuẩn.

## 7.4. Google Calendar Deep Link

Hệ thống không tích hợp Calendar API trực tiếp. Thay vào đó, module kế hoạch outfit tạo URL đến Google Calendar với các tham số:

- Tên sự kiện.
- Thời gian bắt đầu/kết thúc.
- Mô tả outfit.
- Ghi chú thời tiết.

Cách này giảm độ phức tạp OAuth, không cần lưu refresh token và vẫn tận dụng được notification của Google Calendar.

## 7.5. Try-On Provider Adapter

Thử đồ AI là chức năng khó vì phụ thuộc mô hình sinh ảnh và GPU. Project thiết kế provider adapter để có thể đổi provider mà không ảnh hưởng frontend:

- `tryOnProvider.js` nhận input thống nhất.
- Adapter chọn provider theo cấu hình và độ khả dụng.
- Nếu provider đầu lỗi, thử provider tiếp theo hoặc fallback mock.
- Session lưu provider/status để admin xem lỗi.

Đây là hướng thiết kế hợp lý cho đồ án vì vừa thể hiện khả năng tích hợp AI thật, vừa thừa nhận giới hạn free tier.

# Chương 8. Thiết Kế Giao Diện Và Trải Nghiệm Người Dùng

## 8.1. Nguyên Tắc UI/UX

Giao diện của AI Stylist hướng đến cảm giác thời trang, hiện đại nhưng vẫn phải thực dụng. Các nguyên tắc chính:

- Ưu tiên giao diện có thể dùng ngay, không làm landing page dài dòng cho user đã đăng nhập.
- Dùng sidebar để tránh navbar ngang bị vỡ khi có nhiều chức năng.
- Dùng chip cho các lựa chọn nhanh như dịp mặc, loại chuyến đi, filter.
- Dùng card cho item/outfit/album, nhưng tránh card lồng card quá nhiều.
- Dùng icon lucide cho nút và nhóm chức năng.
- Hạn chế bắt user cuộn khi kết quả quan trọng có thể nằm trong viewport.
- Text tiếng Việt có dấu, label rõ, tránh xen mã tiếng Anh trên UI.
- Thời tiết ảnh hưởng theme nhưng phải giữ tương phản chữ tốt.

## 8.2. Weather Theme

Weather theme là điểm nhấn UX của project. Giao diện có thể chuyển tone theo thời tiết:

- Nắng/nóng: vàng ấm nhưng không quá chói.
- Mưa/mây: xanh hoặc xanh xám dịu.
- Đêm: nền tối sang trọng, tăng độ tương phản chữ.
- Mát: xanh nhẹ hoặc pastel ít bão hòa.

Điều cần kiểm soát là tương phản. Nếu nền tối, chữ sidebar và card cần sáng hơn. Nếu nền vàng, chữ có thể dùng màu đậm. Theme không chỉ làm đẹp mà còn truyền tải ngữ cảnh thời tiết cho người dùng.

## 8.3. Thiết Kế Theo Laptop

Người dùng trong quá trình demo chủ yếu sử dụng laptop. Vì vậy nhiều màn hình đã được chỉnh theo nguyên tắc:

- Header gọn, tránh chiếm quá nhiều chiều dọc.
- Kết quả outfit hiện gần vùng chọn.
- Bộ lọc tủ đồ thu gọn để item hiện sớm.
- Try-on có bố cục 3 cột: ảnh người, chọn đồ, kết quả.
- Lookbook tách album và chi tiết album để tránh nhồi quá nhiều outfit vào card đại diện.
- Packing list có layout theo ngày và checklist bên cạnh.

## 8.4. I18n

Project có hạ tầng i18n với `I18nContext` và `translations.js`, nhưng trong giai đoạn hiện tại ưu tiên tiếng Việt. Mã dữ liệu có thể là code tiếng Anh hoặc không dấu để ổn định trong database, nhưng UI cần ánh xạ sang tiếng Việt có dấu thông qua `metadataLabels.js` hoặc taxonomy label.

# Chương 9. Bảo Mật Và Phân Quyền

## 9.1. Xác Thực JWT

Sau khi đăng nhập thành công, backend cấp JWT cho frontend. Frontend gửi token trong header Authorization khi gọi các API cần đăng nhập. Middleware `requireAuth` kiểm tra token, xác định user và chặn request không hợp lệ.

## 9.2. Mã Hóa Mật Khẩu

Mật khẩu không được lưu plaintext. Backend dùng bcrypt để hash mật khẩu. Khi đăng nhập, mật khẩu nhập vào được so sánh với hash trong database.

## 9.3. Rate Limiting

Backend có middleware rate limiting cơ bản để hạn chế thao tác lặp trong thời gian ngắn, đặc biệt ở:

- Đăng nhập.
- Đăng ký.
- Quên mật khẩu.
- Reset mật khẩu.
- Một số endpoint AI hoặc upload nếu cần mở rộng.

Mục tiêu là đủ bảo mật cho đồ án và tránh spam, không xây dựng hệ thống chống tấn công phức tạp cấp production.

## 9.4. Phân Quyền Admin

Các route admin được bảo vệ bằng `requireAdmin`. User thường không thể truy cập `/api/admin`. Super admin có quyền cao nhất và được bảo vệ khỏi thao tác tự khóa hoặc bị hạ quyền.

## 9.5. Quản Lý Secret

Các thông tin nhạy cảm như JWT secret, MongoDB URI, Groq key, OpenWeather key, Brevo SMTP password, try-on provider key phải nằm trong `.env`. Không đưa secret vào frontend, git hoặc tài liệu.

## 9.6. Rủi Ro Còn Tồn Tại

Một số rủi ro cần ghi nhận:

- Nếu email giả được dùng khi đăng ký, user không thể nhận OTP quên mật khẩu.
- Provider AI miễn phí có thể hết quota hoặc thay đổi API.
- Upload ảnh cần kiểm soát dung lượng và định dạng kỹ hơn nếu triển khai thật.
- Hệ thống cần bổ sung test tự động nếu chuyển từ đồ án sang sản phẩm.

# Chương 10. Kiểm Thử Và Đánh Giá

## 10.1. Trạng Thái Test Hiện Tại

Trong `backend/package.json`, script test hiện tại trả về thông báo `No automated tests configured`. Điều này có nghĩa project chưa có bộ test tự động chính thức. Việc kiểm thử hiện chủ yếu dựa trên chạy app, thao tác thủ công theo từng luồng và kiểm tra lỗi giao diện/logic.

## 10.2. Checklist Kiểm Thử Thủ Công

| Nhóm | Kịch bản cần kiểm tra |
| --- | --- |
| Auth | Đăng ký, đăng nhập, sai mật khẩu, quên mật khẩu, reset OTP, logout. |
| Profile | Cập nhật cá nhân, phong cách, vóc dáng, bảo mật. |
| Upload | Upload 1 ảnh, upload 3 ảnh, định dạng JPG/PNG/WEBP/AVIF, AI fallback, chỉnh metadata, lưu. |
| Wardrobe | Lọc, tìm kiếm, phân trang, yêu thích, xem chi tiết, sửa, xóa. |
| Outfit | Chọn chip, nhập ngữ cảnh, thể thao/tiệc tùng chi tiết, weather, phong thủy, lưu outfit, mặc hôm nay. |
| Wear History | Ghi mặc hôm nay, xóa log, kiểm tra last worn và thống kê. |
| Wishlist | Xem gợi ý, thêm vào cần mua, đánh dấu đã mua/bỏ qua. |
| Lookbook | Tạo album, thêm outfit vào đúng album, xem chi tiết album, xóa outfit khỏi album. |
| Report/Insight | Kiểm tra điểm, nhóm trùng, thiếu món, màu phổ biến, item chưa dùng. |
| Outfit Plan | Tạo kế hoạch tương lai, countdown, forecast, mở Google Calendar. |
| Packing List | Dropdown điểm đến, custom điểm đến, số ngày, forecast, outfit theo ngày, checklist. |
| Color Harmony | Chọn 2 item bằng ảnh, chấm điểm, modal kết quả. |
| Cleanup | Rule scan, AI scan, chọn item, xác nhận xóa. |
| Try-on | Chọn ảnh người, chọn áo/quần theo bất kỳ thứ tự, provider success/fallback. |
| Admin | Đăng nhập admin, xem thống kê, khóa user, đổi mật khẩu, taxonomy. |

## 10.3. Đánh Giá Kết Quả

Project đã đạt được mục tiêu xây dựng một hệ thống tủ đồ thông minh nhiều chức năng, có AI API, weather, rule engine, admin và tài liệu module. Điểm mạnh nằm ở việc không chỉ “chat với AI” mà biến dữ liệu tủ đồ thành các luồng thực tế: mặc hôm nay, dọn tủ, mua gì, đi du lịch mang gì, outfit tương lai nên mặc gì. Các phản hồi outfit đã được chuyển thành tín hiệu cá nhân hóa có giới hạn; dọn tủ có thêm bằng chứng dHash; quản trị viên có thể kiểm tra nhanh trạng thái tích hợp dịch vụ mà không xem được secret.

Điểm cần cải thiện nếu phát triển tiếp:

- Bổ sung test tự động cho service scoring, auth và controller quan trọng.
- Chuẩn hóa toàn bộ text UI để loại bỏ lỗi encoding/không dấu.
- Nâng cấp try-on bằng provider ổn định hoặc self-host khi có GPU.
- Tối ưu cache weather/AI để giảm số lần gọi API.
- Thêm logging có cấu trúc cho admin dashboard.
- Mở rộng kiểm tra trạng thái dịch vụ thành monitoring production có metric, lịch sử và cảnh báo.

# Chương 11. Kết Quả Đạt Được

## 11.1. Về Chức Năng

Project đã triển khai một tập chức năng tương đối đầy đủ cho một hệ thống AI Personal Stylist:

- Quản lý tài khoản và hồ sơ cá nhân.
- Quản lý tủ đồ theo metadata.
- AI phân tích ảnh quần áo.
- Gợi ý outfit theo bối cảnh, thời tiết và rule engine.
- Lưu và xem lại outfit.
- Lịch mặc đồ.
- Wishlist.
- Lookbook.
- Báo cáo tủ đồ.
- Insight cá nhân.
- Kế hoạch outfit tương lai.
- Packing list.
- Phối màu.
- Dọn tủ.
- Thử đồ AI.
- Admin dashboard.
- Taxonomy metadata.

## 11.2. Về Kiến Trúc

Project đã chuyển từ hướng có nguy cơ nặng như microservice hoặc AI local sang kiến trúc monolith nhẹ, phù hợp demo và bảo trì. Backend đã tách controller/service/model, frontend tách page/component/context. Đây là cấu trúc đủ chuẩn cho một đồ án tốt nghiệp có nhiều module.

## 11.3. Về Trải Nghiệm Người Dùng

Giao diện đã được tối ưu theo hướng:

- Sidebar thay navbar ngang để chứa nhiều chức năng.
- Theme động theo thời tiết.
- Upload batch 3 ảnh có UI duyệt metadata.
- Outfit result nằm gần khu vực thao tác.
- Lookbook có album và chi tiết album.
- Packing list có outfit theo ngày và checklist.
- Try-on có kết quả nằm cùng màn hình thao tác.

## 11.4. Về Tính Thực Tế

Các chức năng không chỉ mang tính demo mà có thể dùng trong đời sống:

- Người dùng thật có thể quản lý tủ đồ.
- Người dùng có thể biết hôm nay nên mặc gì.
- Người dùng có thể chuẩn bị vali cho chuyến đi.
- Người dùng có thể ghi lại lịch sử mặc.
- Người dùng có thể nhận biết món nào nên mua thêm.
- Admin có thể quan sát hoạt động hệ thống.

# Chương 12. Hạn Chế

## 12.1. Hạn Chế Về AI Try-On

Thử đồ AI phụ thuộc provider ngoài. Các provider miễn phí hoặc trial thường có quota thấp, tốc độ không ổn định hoặc yêu cầu billing. Hệ thống đã có adapter và fallback nhưng chưa thể đảm bảo chất lượng thử đồ thật ở mọi thời điểm.

## 12.2. Hạn Chế Về Test Tự Động

Project chưa có test tự động đầy đủ. Điều này là hạn chế nếu muốn triển khai production. Với đồ án, cần bổ sung ít nhất unit test cho service scoring, auth và rule engine để tăng độ tin cậy.

## 12.3. Hạn Chế Về Dữ Liệu Đầu Vào

AI phân tích ảnh phụ thuộc chất lượng ảnh:

- Ảnh quá mờ có thể nhận sai loại đồ.
- Ảnh có nhiều món trong một khung hình dễ làm metadata sai.
- Ảnh AVIF/WEBP có thể cần chuyển đổi trước khi gửi một số provider.

## 12.4. Hạn Chế Về Phong Thủy

Phong thủy trong MVP mới ở mức ngũ hành theo năm sinh và màu phù hợp. Đây là hướng vừa nhẹ vừa dễ giải thích, nhưng chưa phải lịch vạn niên đầy đủ. Bản nâng cấp cần tính âm lịch/can chi ngày trong backend.

## 12.5. Hạn Chế Về Thông Báo

Kế hoạch outfit dùng Google Calendar deep link để nhắc lịch. Đây là thiết kế nhẹ, nhưng hệ thống không tự gửi notification nội bộ.

# Chương 13. Hướng Phát Triển

## 13.1. Nâng Cấp AI Try-On

Các hướng có thể nghiên cứu:

- Dùng provider trả phí ổn định hơn khi có ngân sách.
- Self-host mô hình try-on khi có GPU.
- Dùng pipeline chain upper/lower tốt hơn.
- Chuẩn hóa ảnh catalog để tăng chất lượng thử đồ.
- Tách try-on thành module worker nếu xử lý nặng hơn trong tương lai.

## 13.2. Nâng Cấp Phong Thủy

Hướng nâng cấp:

- Tính âm lịch.
- Tính can chi ngày.
- Tính màu hợp ngày và hợp mệnh.
- Giải thích rõ mức ảnh hưởng phong thủy trong outfit.

AI không nên tự tính lịch âm mà chỉ nhận kết quả đã tính từ backend.

## 13.3. Nâng Cấp Recommendation

Các cải tiến:

- Học từ lịch sử user chọn/lưu/xóa outfit.
- Tăng trọng số theo rating trong wear log.
- Tạo nhiều phương án outfit thay vì một outfit.
- Cho user chọn mức ưu tiên: thoải mái, nổi bật, trang trọng, phong thủy, thời tiết.
- Gợi ý mua ngoài tủ bằng AI với nhiều mức ngân sách.

## 13.4. Nâng Cấp Admin

Admin có thể được bổ sung:

- Biểu đồ theo ngày/tuần/tháng.
- Log lỗi provider chi tiết hơn.
- Quản lý API usage.
- Export báo cáo.
- Kiểm duyệt taxonomy nâng cao.

## 13.5. Nâng Cấp Triển Khai

Nếu triển khai thật:

- Thêm Docker Compose cho backend/frontend/MongoDB.
- Thêm CI lint/build/test.
- Thêm backup database.
- Thêm object storage cho ảnh.
- Thêm monitoring/logging có cấu trúc.

# Chương 14. Kết Luận

AI Stylist là một project có định hướng rõ: xây dựng hệ thống quản lý tủ đồ cá nhân nhẹ nhưng nhiều chức năng, kết hợp AI API, rule engine và dữ liệu thời tiết để giải quyết bài toán mặc gì hằng ngày. Điểm mạnh của đề tài là không chạy theo kiến trúc quá nặng mà tập trung vào trải nghiệm thực tế, dữ liệu có cấu trúc và logic nghiệp vụ có thể kiểm soát.

Với kiến trúc React/Vite, Node.js/Express monolith và MongoDB, hệ thống phù hợp điều kiện phát triển của sinh viên, dễ chạy demo và đủ mở rộng. Các module như upload AI, outfit recommendation, wear history, lookbook, packing list, wardrobe report, insight và admin dashboard giúp project có chiều sâu hơn một app CRUD thông thường.

Tuy vẫn còn hạn chế ở thử đồ AI, test tự động và độ ổn định provider miễn phí, project đã có nền tảng tốt để phát triển tiếp. Nếu được đầu tư thêm thời gian, hệ thống có thể nâng cấp thành một sản phẩm cá nhân hóa thời trang thực tế, hỗ trợ người dùng quản lý, phân tích và khai thác chính tủ đồ của mình một cách thông minh hơn.

# Phụ Lục A. Cấu Trúc Thư Mục Chính

```text
ai-styling-assistant/
├── backend/
│   ├── server.js
│   ├── package.json
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middlewares/
│       ├── models/
│       ├── routes/
│       └── services/
├── frontend/
│   ├── package.json
│   └── src/
│       ├── components/
│       ├── context/
│       ├── i18n/
│       ├── pages/
│       └── utils/
└── docs/
    ├── README.md
    ├── 01-project-overview.md
    ├── 02-architecture.md
    ├── 03-database-design.md
    ├── 04-api-reference.md
    ├── 05-feature-modules.md
    ├── 06-ai-weather-and-provider-integrations.md
    ├── 07-auth-security-roles.md
    ├── 08-frontend-ui-ux.md
    ├── 09-setup-run-and-demo.md
    ├── 10-testing-and-quality-checklist.md
    └── features/
```

# Phụ Lục B. Biến Môi Trường Tham Khảo

Không đưa giá trị thật vào báo cáo hoặc repository. Các biến dưới đây chỉ là tên cấu hình tham khảo:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ai-stylist
JWT_SECRET=change_me

GROQ_API_KEYS=key_1,key_2
OPENWEATHER_API_KEY=change_me

SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_USER=change_me
SMTP_PASS=change_me
SMTP_FROM=no-reply@example.com

MIRRAGO_CLIENT_ID=change_me
MIRRAGO_CLIENT_SECRET=change_me
LIGHTX_API_KEY=change_me
GEMINI_API_KEYS=key_1,key_2
REPLICATE_API_TOKEN=change_me
FAL_KEY=change_me
```

# Phụ Lục C. Lệnh Chạy Project

Backend:

```bash
cd backend
npm install
npm run dev
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

Kiểm tra backend:

```bash
curl http://localhost:5000/health
```

Build frontend:

```bash
cd frontend
npm run build
```

Kiểm tra backend test script hiện tại:

```bash
cd backend
npm test
```

# Phụ Lục D. Danh Mục Tài Liệu Kỹ Thuật Trong Project

Các tài liệu chi tiết đang nằm trong thư mục `docs`:

- `docs/01-project-overview.md`: tổng quan project.
- `docs/02-architecture.md`: kiến trúc.
- `docs/03-database-design.md`: thiết kế cơ sở dữ liệu.
- `docs/04-api-reference.md`: API reference.
- `docs/05-feature-modules.md`: danh sách 18 nhóm chức năng.
- `docs/06-ai-weather-and-provider-integrations.md`: tích hợp AI, weather, provider.
- `docs/07-auth-security-roles.md`: xác thực, bảo mật, phân quyền.
- `docs/08-frontend-ui-ux.md`: UI/UX frontend.
- `docs/09-setup-run-and-demo.md`: setup, chạy, demo.
- `docs/10-testing-and-quality-checklist.md`: checklist kiểm thử.
- `docs/features/*.md`: tài liệu chi tiết từng nhóm chức năng.

# Phụ Lục E. Gợi Ý Bố Cục Khi Chuyển Thành Báo Cáo Chính Thức

Khi chuyển tài liệu này thành báo cáo nộp chính thức, có thể bổ sung:

1. Trang bìa theo mẫu của trường.
2. Phiếu giao nhiệm vụ hoặc xác nhận giảng viên hướng dẫn.
3. Lời cảm ơn.
4. Mục lục.
5. Danh mục hình ảnh.
6. Danh mục bảng biểu.
7. Danh mục từ viết tắt.
8. Ảnh chụp giao diện từng module.
9. Kết quả kiểm thử có bảng pass/fail.
10. Phụ lục mã nguồn hoặc đường dẫn repository nếu được phép.

Nếu dùng Pandoc, nên giữ heading theo cấp `#`, `##`, `###`, dùng bảng Markdown đơn giản và dùng fenced code block cho PlantUML để tránh lỗi format khi xuất DOCX.
