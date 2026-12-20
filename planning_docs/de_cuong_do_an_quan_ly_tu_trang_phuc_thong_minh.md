---
title: "ĐỀ CƯƠNG ĐỒ ÁN TỐT NGHIỆP"
subtitle: "Xây dựng hệ thống quản lý tủ trang phục thông minh"
author: "Sinh viên thực hiện: Nguyễn Văn Dũng"
date: "Tháng 09 năm 2026"
lang: vi-VN
---

# ĐỀ CƯƠNG ĐỒ ÁN TỐT NGHIỆP

## Thông tin chung

| Nội dung | Thông tin |
| --- | --- |
| Tên đề tài | Xây dựng hệ thống quản lý tủ trang phục thông minh |
| Sinh viên thực hiện | Nguyễn Văn Dũng |
| Mã số sinh viên | ................................................................ |
| Lớp | ................................................................ |
| Khoa | Công nghệ thông tin |
| Giảng viên hướng dẫn | Võ Thị Mỹ |
| Thời gian thực hiện dự kiến | Từ tháng 09/2026 đến khi hoàn thành đồ án tốt nghiệp |
| Hình thức sản phẩm | Website quản lý tủ trang phục cá nhân và gợi ý phối đồ thông minh |

## 1. Lý do chọn đề tài

Trong đời sống hằng ngày, nhu cầu mặc đẹp, mặc phù hợp với hoàn cảnh và tận dụng tốt quần áo sẵn có là một nhu cầu rất thực tế. Nhiều người có nhiều trang phục nhưng vẫn thường gặp các vấn đề như không biết hôm nay nên mặc gì, khó nhớ món nào đã lâu chưa mặc, mua thêm đồ theo cảm tính, mang quá nhiều hoặc thiếu đồ khi đi du lịch, hoặc phối đồ chưa phù hợp với thời tiết và hoàn cảnh.

Hiện nay, các nền tảng thương mại điện tử và mạng xã hội thời trang thường tập trung vào việc giới thiệu sản phẩm mới, xu hướng mới hoặc bán hàng. Tuy nhiên, nhu cầu quan trọng của người dùng cá nhân là quản lý chính tủ trang phục hiện có của mình và nhận được gợi ý dựa trên dữ liệu cá nhân. Đây là một hướng ứng dụng thực tế, gần gũi và có khả năng mở rộng tốt.

Bên cạnh đó, trí tuệ nhân tạo đang được ứng dụng mạnh trong nhận diện hình ảnh, sinh nội dung và hỗ trợ ra quyết định. Nếu biết kết hợp AI với dữ liệu tủ trang phục, thời tiết, lịch sử mặc và các quy tắc phối đồ, hệ thống có thể hỗ trợ người dùng chọn trang phục nhanh hơn, hợp lý hơn và cá nhân hóa hơn. Vì vậy, đề tài **“Xây dựng hệ thống quản lý tủ trang phục thông minh”** được lựa chọn nhằm xây dựng một hệ thống phần mềm có tính ứng dụng thực tế, thể hiện được kiến thức về phát triển web, cơ sở dữ liệu, tích hợp API, xử lý ảnh ở mức ứng dụng và thiết kế trải nghiệm người dùng.

Đề tài tập trung vào **xây dựng hệ thống phần mềm ứng dụng AI**, không đặt mục tiêu nghiên cứu hoặc đề xuất thuật toán học sâu mới. AI được dùng như một thành phần hỗ trợ phân tích ảnh, gợi ý và giải thích kết quả; còn logic nghiệp vụ chính của hệ thống được tổ chức bằng dữ liệu, rule engine, scoring và các API backend.

## 2. Vấn đề thực tế cần giải quyết

Đề tài hướng đến giải quyết các vấn đề sau:

1. Người dùng khó quản lý đầy đủ tủ trang phục cá nhân nếu chỉ ghi nhớ thủ công.
2. Người dùng thường mất thời gian lựa chọn trang phục theo từng dịp như đi học, đi làm, đi chơi, hẹn hò, tiệc tùng hoặc thể thao.
3. Việc phối đồ dễ bị ảnh hưởng bởi cảm tính, thiếu thông tin về màu sắc, mùa, phong cách, thời tiết và lịch sử sử dụng.
4. Khi đi du lịch hoặc công tác, người dùng thường chưa có công cụ hỗ trợ gom outfit theo ngày và chuẩn bị danh sách hành lý hợp lý.
5. Người dùng khó biết tủ trang phục đang thiếu gì, món nào nên mua thêm, món nào bị trùng lặp hoặc ít được sử dụng.
6. Các ứng dụng phổ biến thường thiên về mua sắm hoặc mạng xã hội, chưa tập trung đủ vào việc quản lý tủ đồ cá nhân theo dữ liệu.

Từ các vấn đề trên, hệ thống được định hướng trở thành một trợ lý quản lý tủ trang phục cá nhân, giúp người dùng số hóa tủ đồ, phân tích thông tin trang phục, gợi ý outfit theo bối cảnh và đưa ra các báo cáo hữu ích.

## 3. Mục tiêu của đề tài

### 3.1. Mục tiêu tổng quát

Xây dựng một website quản lý tủ trang phục thông minh cho phép người dùng lưu trữ, phân loại, tìm kiếm, phân tích và khai thác tủ trang phục cá nhân. Hệ thống hỗ trợ gợi ý phối đồ theo hoàn cảnh, thời tiết, mùa, lịch sử mặc và dữ liệu cá nhân; đồng thời cung cấp các chức năng phụ trợ như kế hoạch mặc đồ, danh sách hành lý, wishlist, lookbook, báo cáo tủ đồ và trang quản trị.

### 3.2. Mục tiêu cụ thể

Các mục tiêu cụ thể của đồ án bao gồm:

1. Xây dựng hệ thống đăng ký, đăng nhập, phân quyền người dùng và quản trị viên.
2. Xây dựng chức năng quản lý hồ sơ cá nhân phục vụ gợi ý trang phục.
3. Xây dựng chức năng upload ảnh trang phục và phân tích metadata như loại đồ, phong cách, dịp mặc, màu sắc, mùa, form dáng và chất liệu.
4. Xây dựng tủ trang phục cá nhân với khả năng xem, lọc, tìm kiếm, chỉnh sửa, đánh dấu yêu thích và xóa trang phục.
5. Xây dựng module gợi ý outfit theo dịp mặc, thời tiết, rule engine, scoring và lịch sử sử dụng.
6. Xây dựng chức năng thay thế từng món trong outfit khi người dùng chưa hài lòng với gợi ý ban đầu.
7. Xây dựng lịch sử outfit, lịch mặc đồ và cơ chế ghi nhận món đã mặc.
8. Xây dựng wishlist để phân tích thiếu món theo mục tiêu và gợi ý món nên mua ngoài đời.
9. Xây dựng tủ đồ theo mùa để hệ thống ưu tiên món phù hợp thời tiết.
10. Xây dựng lookbook để lưu các outfit đẹp thành bộ sưu tập theo ngữ cảnh.
11. Xây dựng báo cáo tổng thể và insight cá nhân về tủ trang phục.
12. Xây dựng chức năng lập kế hoạch outfit trong tương lai dựa trên dự báo thời tiết.
13. Xây dựng chức năng packing list giúp chuẩn bị hành lý theo điểm đến, số ngày và thời tiết.
14. Xây dựng chức năng chấm điểm phối màu, dọn tủ thông minh và thử đồ AI ở mức ứng dụng.
15. Xây dựng trang admin để theo dõi người dùng, số lượng trang phục, lượt phân tích AI, outfit đã tạo, lỗi provider và danh mục metadata.

## 4. Đối tượng sử dụng

Hệ thống dự kiến phục vụ các nhóm người dùng sau:

1. Người dùng cá nhân muốn quản lý tủ trang phục của mình một cách có hệ thống.
2. Sinh viên, nhân viên văn phòng hoặc người thường xuyên cần chọn trang phục theo lịch trình.
3. Người hay đi du lịch, công tác, cần chuẩn bị hành lý và outfit theo ngày.
4. Người muốn mua sắm có định hướng hơn, tránh mua trùng hoặc mua món khó phối.
5. Quản trị viên hệ thống cần theo dõi dữ liệu người dùng, cấu hình danh mục và kiểm soát trạng thái hệ thống.

## 5. Phạm vi thực hiện

### 5.1. Phạm vi chức năng

Trong phạm vi đồ án, hệ thống dự kiến xây dựng các nhóm chức năng chính sau:

#### 5.1.1. Xác thực và hồ sơ người dùng

Người dùng có thể đăng ký tài khoản, đăng nhập, đăng xuất, cập nhật thông tin cá nhân, đổi mật khẩu và sử dụng chức năng quên mật khẩu thông qua mã xác nhận gửi email. Hệ thống có phân quyền user, admin và super admin để phục vụ quản trị.

#### 5.1.2. Quản lý tủ trang phục

Người dùng có thể upload ảnh quần áo, lưu metadata, chỉnh sửa thông tin, tìm kiếm, lọc theo loại đồ, phong cách, màu, mùa, dịp mặc và trạng thái sử dụng. Tủ trang phục là nguồn dữ liệu trung tâm cho toàn bộ các chức năng gợi ý.

#### 5.1.3. Phân tích ảnh và metadata

Hệ thống dự kiến tích hợp AI API để hỗ trợ nhận diện ảnh trang phục và sinh metadata ban đầu. Người dùng vẫn có thể chỉnh sửa lại metadata trước khi lưu nhằm giảm rủi ro AI nhận diện sai.

#### 5.1.4. Gợi ý phối đồ thông minh

Người dùng chọn dịp mặc hoặc nhập ngữ cảnh cụ thể. Hệ thống sử dụng dữ liệu tủ đồ, thời tiết, màu sắc, mùa, lịch sử mặc, rule engine và scoring để đề xuất outfit phù hợp. Nếu provider AI hoạt động, hệ thống có thể dùng AI để viết giải thích tự nhiên cho gợi ý.

#### 5.1.5. Kế hoạch outfit

Người dùng có thể lập kế hoạch mặc đồ cho một thời điểm trong tương lai. Hệ thống lấy dự báo thời tiết gần thời điểm đó để chọn outfit phù hợp, có đồng hồ đếm ngược và đường dẫn thêm sự kiện vào Google Calendar.

#### 5.1.6. Packing list

Người dùng nhập điểm đến, ngày bắt đầu, số ngày đi và kiểu chuyến đi. Hệ thống gợi ý outfit theo từng ngày, gom danh sách món cần mang, giảm trùng lặp và nhắc vật dụng bổ sung theo thời tiết hoặc ngữ cảnh chuyến đi.

#### 5.1.7. Lịch sử mặc đồ và lookbook

Người dùng có thể lưu outfit, đánh dấu đã mặc hôm nay, xem lịch sử outfit và gom outfit đẹp vào lookbook theo album như đi học, đi làm, đi chơi, hẹn hò hoặc du lịch.

#### 5.1.8. Wishlist và phân tích thiếu món

Hệ thống phân tích tủ trang phục để phát hiện các khoảng trống như thiếu giày, thiếu áo basic, thiếu đồ công sở, thiếu đồ thể thao hoặc thiếu món phù hợp du lịch biển. Từ đó, hệ thống gợi ý các món nên mua bên ngoài; sau khi mua, người dùng có thể tự thêm món đó vào tủ trang phục.

#### 5.1.9. Báo cáo, insight và dọn tủ

Hệ thống cung cấp báo cáo về cơ cấu tủ đồ, màu sắc phổ biến, nhóm đồ trùng, món ít dùng, độ cân bằng giữa các loại trang phục, độ sẵn sàng theo thời tiết và các gợi ý cải thiện tủ đồ.

#### 5.1.10. Thử đồ AI

Hệ thống dự kiến tích hợp một số provider thử đồ AI để người dùng chọn ảnh người và trang phục muốn thử. Do phụ thuộc vào quota, tốc độ và độ ổn định của provider bên ngoài, chức năng này được xem là tính năng mở rộng ở mức ứng dụng, có fallback để luồng demo không bị gãy.

#### 5.1.11. Quản trị hệ thống

Admin có thể xem thống kê tổng quan như số người dùng, số món đồ đã upload, số lượt phân tích AI, số outfit đã tạo, lỗi provider, danh mục phổ biến và quản lý user hoặc taxonomy metadata.

### 5.2. Phạm vi kỹ thuật

Hệ thống được xây dựng theo mô hình web app gồm frontend, backend và cơ sở dữ liệu. Frontend chịu trách nhiệm giao diện và trải nghiệm người dùng. Backend chịu trách nhiệm xác thực, xử lý nghiệp vụ, gọi AI provider, gọi API thời tiết, quản lý dữ liệu và trả API cho frontend. Cơ sở dữ liệu lưu thông tin user, trang phục, outfit, lịch mặc, wishlist, lookbook, kế hoạch outfit, packing list và dữ liệu quản trị.

### 5.3. Ngoài phạm vi

Đề tài không đặt mục tiêu:

1. Xây dựng mạng xã hội thời trang.
2. Tích hợp thanh toán hoặc bán hàng trực tiếp.
3. Huấn luyện mô hình AI từ đầu.
4. Đề xuất thuật toán deep learning mới.
5. Xây dựng ứng dụng mobile native.
6. Bảo đảm độ chính xác tuyệt đối của thử đồ AI vì phụ thuộc provider bên ngoài.

## 6. Định hướng giải pháp

### 6.1. Kiến trúc tổng thể

Hệ thống dự kiến xây dựng theo kiến trúc monolith nhẹ:

1. **Frontend**: React/Vite, hiển thị giao diện, gọi API backend, quản lý trạng thái người dùng và trải nghiệm tương tác.
2. **Backend**: Node.js/Express, tổ chức route, controller, middleware, service, tích hợp provider ngoài và xử lý logic nghiệp vụ.
3. **Database**: MongoDB/Mongoose, lưu trữ dữ liệu người dùng và toàn bộ dữ liệu tủ trang phục.
4. **AI và API ngoài**: Groq hoặc provider tương đương cho phân tích ảnh/giải thích; OpenWeatherMap cho thời tiết; email SMTP cho quên mật khẩu; Google Calendar link cho kế hoạch outfit.

Kiến trúc này phù hợp với đồ án tốt nghiệp vì dễ triển khai, dễ demo, dễ bảo trì và vẫn thể hiện đầy đủ các lớp của một hệ thống phần mềm thực tế.

### 6.2. Rule engine và scoring

Để hệ thống không phụ thuộc hoàn toàn vào AI, backend dự kiến có lớp rule engine và scoring. Một số quy tắc dự kiến:

1. Trời nóng không ưu tiên áo khoác dày.
2. Trời mưa hạn chế gợi ý giày hoặc quần sáng màu nếu không phù hợp.
3. Đi biển ưu tiên áo thoáng, quần short, màu sáng và món dễ xếp vali.
4. Công sở ưu tiên món lịch sự, trung tính, không quá nổi bật.
5. Hẹn hò ưu tiên màu hài hòa, form gọn và outfit có điểm nhấn vừa đủ.
6. Thể thao ưu tiên đồ co giãn, thoáng khí, dễ vận động.
7. Lịch sử mặc được dùng để tránh lặp lại món quá nhiều nếu còn lựa chọn khác.

AI có thể hỗ trợ viết giải thích tự nhiên, nhưng việc chọn outfit vẫn cần có logic rõ ràng để dễ kiểm thử và bảo vệ khi trình bày đồ án.

### 6.3. Thiết kế dữ liệu

Một số nhóm dữ liệu chính dự kiến:

1. **User**: thông tin tài khoản, vai trò, trạng thái, hồ sơ cá nhân.
2. **WardrobeItem**: ảnh trang phục, loại đồ, phong cách, màu, mùa, chất liệu, form dáng, độ ấm, trạng thái yêu thích, ngày mặc gần nhất.
3. **Outfit**: tập hợp các món đồ được phối, dịp mặc, điểm số, giải thích, trạng thái yêu thích.
4. **WearLog**: lịch sử người dùng đã mặc outfit hoặc item vào ngày nào.
5. **WishlistItem**: món nên mua, lý do, mức ưu tiên, trạng thái đã mua hoặc bỏ qua.
6. **LookbookCollection**: album lưu outfit theo bối cảnh.
7. **OutfitPlan**: kế hoạch mặc đồ trong tương lai, thời điểm, thời tiết dự báo, outfit snapshot.
8. **PackingPlan**: kế hoạch hành lý theo chuyến đi, outfit theo ngày và checklist vali.
9. **Taxonomy**: danh mục metadata như loại đồ, phong cách, dịp mặc, nhóm màu, mùa, form dáng.

## 7. Công nghệ dự kiến sử dụng

### 7.1. Frontend

1. React.
2. Vite.
3. React Router.
4. Axios.
5. Tailwind CSS.
6. Lucide React icons.

### 7.2. Backend

1. Node.js.
2. Express.
3. Mongoose.
4. JWT cho xác thực.
5. bcrypt cho hash mật khẩu.
6. multer và sharp cho upload/xử lý ảnh.
7. express-rate-limit cho giới hạn request cơ bản.
8. nodemailer cho gửi email khôi phục mật khẩu.

### 7.3. Cơ sở dữ liệu và tích hợp ngoài

1. MongoDB hoặc MongoDB Atlas.
2. Groq API hoặc provider AI tương đương cho phân tích ảnh/giải thích.
3. OpenWeatherMap API cho thời tiết hiện tại và dự báo.
4. SMTP email cho OTP quên mật khẩu.
5. Google Calendar link để chuyển dữ liệu kế hoạch sang lịch cá nhân của người dùng.
6. Một số provider thử đồ AI có thể thử nghiệm như LightX, Hugging Face hoặc Gemini Image tùy điều kiện API key/quota.

## 8. Phương pháp thực hiện

Đề tài dự kiến được thực hiện theo hướng xây dựng phần mềm thực nghiệm:

1. Khảo sát bài toán quản lý tủ trang phục cá nhân và nhu cầu gợi ý phối đồ.
2. Phân tích yêu cầu chức năng và phi chức năng.
3. Thiết kế kiến trúc hệ thống, cơ sở dữ liệu và luồng API.
4. Xây dựng backend trước các module nền tảng như auth, user, wardrobe, upload.
5. Xây dựng frontend tương ứng theo từng module.
6. Tích hợp AI provider và API thời tiết.
7. Xây dựng rule engine/scoring cho gợi ý outfit.
8. Mở rộng các chức năng nâng cao như kế hoạch outfit, packing list, wishlist, lookbook, report, insight và admin.
9. Kiểm thử thủ công theo kịch bản người dùng, kiểm tra build/lint và rà soát lỗi giao diện.
10. Viết tài liệu, báo cáo và chuẩn bị demo.

## 9. Yêu cầu chức năng dự kiến

| Mã | Nhóm chức năng | Mô tả ngắn |
| --- | --- | --- |
| F01 | Xác thực | Đăng ký, đăng nhập, quên mật khẩu, đổi mật khẩu, phân quyền |
| F02 | Hồ sơ | Quản lý thông tin cá nhân, phong cách, vóc dáng |
| F03 | Upload trang phục | Upload ảnh, phân tích metadata, chỉnh sửa trước khi lưu |
| F04 | Tủ trang phục | Xem, lọc, tìm kiếm, sửa, xóa, yêu thích trang phục |
| F05 | Gợi ý outfit | Gợi ý phối đồ theo dịp, thời tiết, lịch sử mặc và rule engine |
| F06 | Đổi món trong outfit | Đổi áo, đổi quần, đổi giày hoặc món yếu nhất trong outfit |
| F07 | Lịch sử outfit | Lưu outfit, xem outfit đã tạo, đánh dấu yêu thích |
| F08 | Lịch mặc | Ghi nhận ngày nào đã mặc món/outfit nào |
| F09 | Tủ đồ theo mùa | Phân loại trang phục theo mùa và ưu tiên theo thời tiết |
| F10 | Wishlist | Gợi ý món nên mua theo khoảng trống tủ đồ và mục tiêu |
| F11 | Lookbook | Lưu outfit vào album/bộ sưu tập |
| F12 | Báo cáo tủ đồ | Chấm điểm và phân tích tổng thể tủ trang phục |
| F13 | Insight cá nhân | Đưa ra nhận xét cá nhân hóa dựa trên dữ liệu tủ đồ |
| F14 | Kế hoạch outfit | Lên lịch mặc đồ tương lai theo dự báo thời tiết |
| F15 | Packing list | Gợi ý outfit và checklist hành lý cho chuyến đi |
| F16 | Chấm điểm màu | Đánh giá độ hài hòa màu giữa các món |
| F17 | Dọn tủ | Phát hiện món trùng, món lâu không mặc, món lệch hồ sơ |
| F18 | Thử đồ AI | Thử trang phục trên ảnh người bằng provider AI |
| F19 | Admin | Theo dõi thống kê, user, lỗi AI/provider và taxonomy |

## 10. Yêu cầu phi chức năng dự kiến

1. **Dễ sử dụng**: giao diện rõ ràng, thao tác chính ít bước, phù hợp demo trên màn hình laptop.
2. **Tính ổn định**: nếu AI provider lỗi hoặc hết quota, hệ thống vẫn có fallback rule/scoring.
3. **Bảo mật cơ bản**: mật khẩu được hash, API yêu cầu JWT, có phân quyền user/admin, có rate limiting cho auth.
4. **Khả năng mở rộng**: có thể thêm provider AI, thêm rule phối đồ hoặc thêm taxonomy mới.
5. **Hiệu năng phù hợp đồ án**: dữ liệu người dùng ở quy mô vừa, API trả kết quả nhanh cho demo.
6. **Dễ bảo trì**: mã nguồn tách frontend/backend, backend tách route/controller/model/service.
7. **Tính giải thích được**: các gợi ý outfit và wishlist cần có lý do rõ ràng để người dùng hiểu vì sao hệ thống đề xuất.

## 11. Kế hoạch thực hiện dự kiến

| Giai đoạn | Thời gian dự kiến | Nội dung công việc |
| --- | --- | --- |
| Giai đoạn 1 | Tuần 1 tháng 09/2026 | Hoàn thiện đề cương, xác định phạm vi, phân tích yêu cầu và lập danh sách chức năng |
| Giai đoạn 2 | Tuần 2 tháng 09/2026 | Thiết kế kiến trúc, cơ sở dữ liệu, luồng API và giao diện tổng quan |
| Giai đoạn 3 | Tuần 3-4 tháng 09/2026 | Xây dựng auth, hồ sơ người dùng, upload ảnh và quản lý tủ trang phục |
| Giai đoạn 4 | Tuần 1-2 tháng 10/2026 | Xây dựng gợi ý outfit, rule engine, scoring, thời tiết và lịch sử outfit |
| Giai đoạn 5 | Tuần 3 tháng 10/2026 | Xây dựng lịch mặc, wishlist, tủ đồ theo mùa, lookbook |
| Giai đoạn 6 | Tuần 4 tháng 10/2026 | Xây dựng kế hoạch outfit, packing list, chấm điểm màu, dọn tủ thông minh |
| Giai đoạn 7 | Tuần 1 tháng 11/2026 | Xây dựng admin dashboard, tích hợp thử đồ AI và hoàn thiện fallback |
| Giai đoạn 8 | Tuần 2 tháng 11/2026 | Kiểm thử, tối ưu UI/UX, rà soát lỗi tiếng Việt, lỗi dữ liệu và bảo mật cơ bản |
| Giai đoạn 9 | Tuần 3-4 tháng 11/2026 | Viết báo cáo, hoàn thiện tài liệu kỹ thuật, chuẩn bị slide và kịch bản demo |

Kế hoạch trên có thể điều chỉnh tùy theo lịch học, góp ý của giảng viên hướng dẫn và độ ổn định của các API tích hợp bên ngoài.

## 12. Kết quả dự kiến

Sau khi hoàn thành, đề tài dự kiến đạt được các kết quả sau:

1. Một website quản lý tủ trang phục cá nhân có thể chạy demo cục bộ.
2. Backend API phục vụ đầy đủ các luồng nghiệp vụ chính.
3. Cơ sở dữ liệu MongoDB lưu được user, trang phục, outfit, lịch mặc, wishlist, lookbook, kế hoạch outfit, packing list và dữ liệu quản trị.
4. Chức năng gợi ý outfit có kết hợp rule engine, scoring, thời tiết và AI ở mức hỗ trợ.
5. Chức năng wishlist/packing/report/insight giúp hệ thống có chiều sâu hơn một ứng dụng CRUD thông thường.
6. Trang admin thể hiện quy mô hệ thống và khả năng quản trị.
7. Bộ tài liệu kỹ thuật và báo cáo đồ án phục vụ việc bảo vệ tốt nghiệp.

## 13. Tiêu chí đánh giá dự kiến

Đề tài có thể được đánh giá theo các tiêu chí sau:

1. Mức độ hoàn thiện của các chức năng chính.
2. Tính hợp lý của thiết kế cơ sở dữ liệu.
3. Tính rõ ràng của kiến trúc frontend/backend.
4. Khả năng tích hợp AI và API thời tiết ở mức ứng dụng.
5. Chất lượng rule engine và khả năng giải thích gợi ý.
6. Trải nghiệm người dùng, tính trực quan và tính thẩm mỹ của giao diện.
7. Tính ổn định khi demo, bao gồm fallback khi provider bên ngoài lỗi.
8. Bảo mật cơ bản như JWT, hash mật khẩu, phân quyền và rate limiting.
9. Chất lượng tài liệu, báo cáo và khả năng trình bày khi bảo vệ.

## 14. Rủi ro và hướng xử lý

| Rủi ro | Ảnh hưởng | Hướng xử lý dự kiến |
| --- | --- | --- |
| AI provider hết quota hoặc lỗi | Không phân tích/gợi ý được bằng AI | Xây dựng fallback rule/scoring, không để luồng chính phụ thuộc tuyệt đối vào AI |
| AI nhận diện sai metadata | Gợi ý outfit chưa chính xác | Cho phép người dùng chỉnh metadata trước/sau khi lưu |
| API thời tiết lỗi | Kế hoạch outfit và packing thiếu dữ liệu thời tiết | Dùng dữ liệu mặc định hoặc thông báo rõ trạng thái thời tiết không khả dụng |
| Dữ liệu tủ đồ quá ít | Gợi ý không đa dạng | Hiển thị cảnh báo thiếu món và liên kết sang wishlist |
| UI có nhiều chức năng dễ rối | Trải nghiệm người dùng giảm | Thiết kế sidebar rõ ràng, gom chức năng theo ngữ cảnh, tối ưu responsive |
| Tích hợp thử đồ AI không ổn định | Demo chức năng thử đồ khó bảo đảm | Xem thử đồ AI là chức năng mở rộng, có fallback demo và giải thích giới hạn |

## 15. Tính mới và ý nghĩa thực tiễn

Đề tài không chỉ dừng ở việc lưu danh sách quần áo, mà định hướng xây dựng một hệ thống có khả năng khai thác dữ liệu tủ trang phục. Các điểm có ý nghĩa thực tiễn gồm:

1. Chuyển tủ trang phục cá nhân thành dữ liệu có cấu trúc.
2. Kết hợp thời tiết, hoàn cảnh, lịch sử mặc và rule phối đồ để gợi ý outfit.
3. Giúp người dùng mua sắm có định hướng hơn thông qua wishlist phân tích thiếu món.
4. Hỗ trợ chuẩn bị hành lý theo chuyến đi, giảm việc mang dư hoặc thiếu trang phục.
5. Giúp người dùng hiểu tủ đồ của mình qua báo cáo và insight cá nhân.
6. Có khả năng mở rộng thêm các provider AI hoặc thuật toán gợi ý nâng cao trong tương lai.

Về mặt học thuật và kỹ thuật, đề tài giúp sinh viên vận dụng tổng hợp nhiều kiến thức: phân tích yêu cầu, thiết kế cơ sở dữ liệu, xây dựng REST API, xác thực, phân quyền, upload ảnh, tích hợp API ngoài, xử lý lỗi, thiết kế UI/UX và viết tài liệu hệ thống.

## 16. Kết luận đề cương

Đề tài **“Xây dựng hệ thống quản lý tủ trang phục thông minh”** có tính ứng dụng thực tế, phạm vi phù hợp với đồ án tốt nghiệp ngành Công nghệ thông tin và có đủ chiều sâu để thể hiện năng lực xây dựng hệ thống phần mềm. Trọng tâm của đề tài là xây dựng một web app quản lý tủ trang phục cá nhân, kết hợp AI ở mức ứng dụng với rule engine, scoring, thời tiết và dữ liệu lịch sử để đưa ra gợi ý có giải thích.

Sản phẩm dự kiến sau khi hoàn thành có thể phục vụ demo rõ ràng, có nhiều luồng nghiệp vụ liên kết với nhau và có tài liệu kỹ thuật đầy đủ để trình bày trước giảng viên hướng dẫn, Khoa và hội đồng bảo vệ.

\newpage

## 17. Xác nhận

### Sinh viên thực hiện

Ký và ghi rõ họ tên

\vspace{2cm}

Nguyễn Văn Dũng

### Giảng viên hướng dẫn

Ký và ghi rõ họ tên

\vspace{2cm}

Võ Thị Mỹ
