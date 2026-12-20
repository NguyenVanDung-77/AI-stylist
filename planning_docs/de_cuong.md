---
title: "ĐỀ CƯƠNG ĐỒ ÁN TỐT NGHIỆP"
subtitle: "Xây dựng hệ thống quản lý tủ trang phục thông minh"
author: "Nguyễn Văn Dũng"
date: "Tháng 09 năm 2026"
lang: vi-VN
---

\newpage

# TRƯỜNG ĐẠI HỌC QUY NHƠN

# KHOA CÔNG NGHỆ THÔNG TIN

\vspace{2cm}

# ĐỀ CƯƠNG ĐỒ ÁN TỐT NGHIỆP

\vspace{1cm}

## Tên đề tài

# XÂY DỰNG HỆ THỐNG QUẢN LÝ TỦ TRANG PHỤC THÔNG MINH

\vspace{2cm}

| Nội dung | Thông tin |
| --- | --- |
| Sinh viên thực hiện | **<<Nguyễn Văn Dũng>>** |
| Mã số sinh viên | **<<4551190009>>** |
| Khoa | **<<Công nghệ thông tin>>** |
| Giảng viên hướng dẫn | **<<ThS. Võ Thị Mỹ>>** |
| Thời gian thực hiện dự kiến | Từ tháng 09/2026 đến khi hoàn thành đồ án tốt nghiệp |
| Hình thức sản phẩm | Website quản lý tủ trang phục cá nhân và gợi ý phối đồ thông minh |

\vfill

Quy Nhơn, tháng 09 năm 2026

\newpage

# MỤC LỤC

Mục lục sẽ được tạo tự động khi xuất file sang DOCX bằng Pandoc hoặc khi cập nhật mục lục trong Microsoft Word.

\newpage

# 1. Lý do chọn đề tài

Trong đời sống hằng ngày, việc lựa chọn trang phục phù hợp với hoàn cảnh, thời tiết và phong cách cá nhân là một nhu cầu rất thực tế. Nhiều người sở hữu khá nhiều quần áo nhưng vẫn thường gặp tình trạng không biết hôm nay nên mặc gì, quên mất món nào đã lâu chưa mặc, mua thêm đồ theo cảm tính hoặc phối đồ chưa phù hợp với dịp sử dụng. Khi tủ đồ tăng lên, việc quản lý bằng trí nhớ không còn hiệu quả vì người dùng khó nắm rõ cơ cấu trang phục, màu sắc chủ đạo, món bị trùng lặp, món còn thiếu và khả năng phối giữa các món.

Hiện nay, nhiều nền tảng thời trang tập trung vào thương mại điện tử, mạng xã hội hoặc giới thiệu xu hướng. Các hệ thống đó thường đặt trọng tâm vào việc đề xuất sản phẩm mới, trong khi nhu cầu gần gũi hơn của người dùng là hiểu và khai thác chính tủ trang phục hiện có. Nếu dữ liệu tủ đồ được số hóa thành các thông tin có cấu trúc như loại đồ, màu sắc, phong cách, mùa, dịp mặc, chất liệu, form dáng và lịch sử sử dụng, hệ thống có thể hỗ trợ người dùng ra quyết định tốt hơn thay vì chỉ lưu ảnh.

Bên cạnh đó, trí tuệ nhân tạo và các API hỗ trợ đang tạo điều kiện thuận lợi để xây dựng các ứng dụng cá nhân hóa. AI có thể hỗ trợ phân tích ảnh trang phục, viết giải thích gợi ý, phát hiện khoảng trống trong tủ đồ hoặc mô phỏng thử đồ. Tuy nhiên, đối với một hệ thống đồ án tốt nghiệp, việc phụ thuộc hoàn toàn vào AI sẽ gây rủi ro khi API hết quota, key hết hạn hoặc phản hồi không ổn định. Vì vậy, đề tài định hướng kết hợp AI ở mức ứng dụng với thuật toán gợi ý dựa trên nội dung, rule engine và scoring rõ ràng.

Từ các lý do trên, đề tài "Xây dựng hệ thống quản lý tủ trang phục thông minh" được lựa chọn nhằm xây dựng một website có tính ứng dụng thực tế, đồng thời thể hiện được kiến thức về phát triển web full-stack, thiết kế cơ sở dữ liệu, xây dựng REST API, xác thực người dùng, tích hợp dịch vụ ngoài, xử lý ảnh ở mức ứng dụng, thiết kế thuật toán gợi ý và tổ chức trải nghiệm người dùng.

# 2. Vấn đề thực tế cần giải quyết

Đề tài hướng đến bài toán người dùng có tủ trang phục cá nhân nhưng chưa có công cụ đủ tốt để quản lý và khai thác dữ liệu đó. Khi chỉ nhìn quần áo trực tiếp trong tủ hoặc lưu ảnh rời rạc, người dùng khó biết tủ đồ đang thiên về phong cách nào, màu nào đang quá nhiều, nhóm đồ nào còn thiếu, món nào lâu không sử dụng và món nào nên được ưu tiên trong từng hoàn cảnh.

Một vấn đề khác là quá trình phối đồ thường chịu ảnh hưởng bởi cảm tính. Người dùng có thể chọn một outfit quen thuộc nhiều lần dù vẫn còn các món khác phù hợp hơn. Khi đi học, đi làm, đi chơi, dự tiệc, đi biển hoặc chơi thể thao, mỗi ngữ cảnh lại có yêu cầu khác nhau về độ lịch sự, độ thoáng, màu sắc, chất liệu và mức độ vận động. Nếu hệ thống có thể đọc dữ liệu tủ đồ, thời tiết và lịch sử mặc, việc gợi ý outfit sẽ có cơ sở hơn.

Ngoài phối đồ, người dùng cũng cần được hỗ trợ trong mua sắm và dọn tủ. Một người có thể mua nhiều món cùng màu, cùng form và cùng phong cách nhưng vẫn thiếu giày, thiếu áo basic, thiếu đồ công sở hoặc thiếu đồ thể thao chuyên dụng. Ngược lại, không phải món nào trùng màu cũng nên bỏ; ví dụ một quần dài màu xám và một quần short màu xám phục vụ hai mùa và hai hoàn cảnh khác nhau. Do đó, hệ thống cần phân tích nhiều tiêu chí thay vì đưa ra kết luận đơn giản.

Từ các vấn đề trên, hệ thống được định hướng trở thành một trợ lý quản lý tủ trang phục cá nhân. Trợ lý này giúp người dùng số hóa tủ đồ, cập nhật metadata, gợi ý outfit theo bối cảnh, theo dõi lịch mặc, đề xuất món cần mua, hỗ trợ lập hành lý, tạo lookbook, xem báo cáo, nhận insight và dọn tủ thông minh.

# 3. Mục tiêu của đề tài

## 3.1. Mục tiêu tổng quát

Mục tiêu tổng quát của đề tài là xây dựng một website quản lý tủ trang phục thông minh, cho phép người dùng lưu trữ, phân loại, tìm kiếm, phân tích và khai thác tủ trang phục cá nhân. Hệ thống hỗ trợ gợi ý outfit theo hoàn cảnh, thời tiết, mùa, lịch sử mặc và hồ sơ cá nhân; đồng thời cung cấp các chức năng phụ trợ như lịch mặc, kế hoạch outfit, danh sách hành lý, wishlist, lookbook, báo cáo tủ đồ, dọn tủ thông minh và thử đồ AI ở mức tích hợp provider.

## 3.2. Mục tiêu cụ thể

Về chức năng nền tảng, hệ thống cần có đăng ký, đăng nhập, đăng xuất, cập nhật hồ sơ cá nhân, đổi mật khẩu, quên mật khẩu bằng mã OTP gửi email và phân quyền giữa người dùng thường với quản trị viên. Người dùng sau khi đăng nhập có thể upload ảnh trang phục, nhận metadata nháp từ AI, chỉnh sửa metadata trước khi lưu và quản lý toàn bộ tủ đồ của mình thông qua các thao tác xem, lọc, tìm kiếm, sửa, yêu thích và xóa.

Về chức năng thông minh, hệ thống cần xây dựng module gợi ý outfit dựa trên nội dung trang phục và luật nghiệp vụ. Người dùng có thể chọn dịp mặc hoặc nhập ngữ cảnh cụ thể; backend sử dụng metadata tủ đồ, thời tiết, lịch sử mặc, rule engine và scoring để chọn outfit phù hợp. AI có thể hỗ trợ viết giải thích tự nhiên hoặc gợi ý bổ sung, nhưng quyết định chọn outfit vẫn cần dựa trên logic có thể kiểm thử.

Về chức năng mở rộng, hệ thống cần có lịch sử outfit, lịch mặc, kế hoạch outfit trong tương lai, packing list, wishlist, lookbook, báo cáo tủ đồ, insight cá nhân, chấm điểm phối màu, dọn tủ thông minh, thử đồ AI và trang admin. Các chức năng này sử dụng chung dữ liệu tủ trang phục để tạo thành một hệ thống thống nhất thay vì các module rời rạc.

# 4. Đối tượng sử dụng

Đối tượng sử dụng chính của hệ thống là người dùng cá nhân muốn quản lý tủ trang phục của mình một cách có hệ thống. Nhóm này có thể là sinh viên, nhân viên văn phòng, người thường xuyên phải chọn trang phục theo lịch trình, người hay đi du lịch hoặc người muốn mua sắm có định hướng hơn.

**<<Ngoài người dùng thường, hệ thống còn có quản trị viên. Quản trị viên không trực tiếp quản lý tủ đồ thay người dùng, mà thực hiện các thao tác quản trị như theo dõi thống kê hệ thống, quản lý tài khoản, khóa hoặc mở tài khoản, phân quyền, đổi mật khẩu user khi cần và quản lý danh mục metadata. Trong phạm vi hiện tại, hệ thống chỉ xác định hai vai trò là `user` và `admin`.>>**

# 5. Phạm vi thực hiện

## 5.1. Phạm vi chức năng

Trong phạm vi đồ án, hệ thống xây dựng các nhóm chức năng chính sau. Nhóm xác thực và hồ sơ người dùng cho phép đăng ký, đăng nhập local, đăng nhập Google, cập nhật hồ sơ, đổi mật khẩu và khôi phục mật khẩu bằng OTP qua email khi email nhận được thư thật. Nhóm quản lý tủ trang phục cho phép upload ảnh, phân tích metadata nháp, chỉnh sửa thông tin và quản lý danh sách quần áo cá nhân.

Nhóm gợi ý outfit là phần trọng tâm. Người dùng chọn dịp mặc hoặc nhập ngữ cảnh cụ thể, hệ thống kết hợp dữ liệu tủ đồ, thời tiết, màu sắc, mùa, lịch sử mặc, rule engine và scoring để đề xuất outfit. Nếu dịch vụ AI bên ngoài hoạt động, hệ thống có thể dùng AI để viết giải thích tự nhiên; nếu AI không khả dụng, hệ thống vẫn sử dụng rule/scoring để tạo gợi ý.

Nhóm chức năng theo dõi và tối ưu tủ đồ gồm lịch sử outfit, lịch mặc, wishlist, lookbook, báo cáo, insight và dọn tủ. Wishlist giúp phát hiện món nên mua thêm theo mục tiêu, ví dụ thiếu giày, thiếu áo basic, thiếu đồ công sở, thiếu đồ thể thao hoặc thiếu đồ đi biển. Dọn tủ giúp phát hiện món trùng vai trò, trùng màu/phong cách ở mức đáng chú ý, món ít mặc hoặc món lệch hồ sơ phong cách.

Nhóm chức năng mở rộng gồm kế hoạch outfit, packing list, chấm điểm phối màu, thử đồ AI và trang admin. Kế hoạch outfit dùng thời gian tương lai và dự báo thời tiết để gợi ý trang phục. Packing list hỗ trợ chuẩn bị hành lý theo chuyến đi. Thử đồ AI cho phép người dùng chọn ảnh người và 1-2 món trong tủ để thử qua provider bên ngoài.

## 5.2. Phạm vi kỹ thuật

Hệ thống được xây dựng theo mô hình web app gồm frontend, backend và cơ sở dữ liệu. Frontend sử dụng React/Vite để hiển thị giao diện, điều hướng, quản lý trạng thái người dùng và gọi API backend. Backend sử dụng Node.js/Express để tổ chức route, controller, middleware, service, xử lý nghiệp vụ, xác thực, phân quyền, upload ảnh, tích hợp API ngoài và trả dữ liệu JSON. Cơ sở dữ liệu sử dụng MongoDB thông qua Mongoose để lưu user, trang phục, outfit, lịch mặc, wishlist, lookbook, kế hoạch outfit, phiên thử đồ, taxonomy và log quản trị.

**<<Các dịch vụ AI và API ngoài được tích hợp trực tiếp từ backend thông qua lớp service nội bộ như Groq service, weather service, mail service, color service, phong thủy service và try-on service. Cách tổ chức này giúp backend quản lý khóa API, xử lý lỗi, chuẩn hóa dữ liệu trả về và áp dụng fallback khi dịch vụ bên ngoài không ổn định.>>**

## 5.3. Ngoài phạm vi

Đề tài không đặt mục tiêu xây dựng mạng xã hội thời trang, không tích hợp thanh toán hoặc bán hàng trực tiếp, không huấn luyện mô hình AI từ đầu, không đề xuất thuật toán deep learning mới, không xây dựng ứng dụng mobile native và không bảo đảm độ chính xác tuyệt đối của chức năng thử đồ AI. Chất lượng thử đồ phụ thuộc vào ảnh đầu vào, quota, tốc độ và độ ổn định của provider bên ngoài.

# 6. Định hướng giải pháp

## 6.1. Kiến trúc tổng thể

Hệ thống được định hướng xây dựng theo kiến trúc monolith nhẹ, trong đó frontend và backend tách thư mục nhưng backend không chia thành nhiều microservice. Frontend React/Vite chịu trách nhiệm giao diện, điều hướng và tương tác người dùng. Backend Node.js/Express chịu trách nhiệm xác thực, phân quyền, xử lý nghiệp vụ, gọi các service tích hợp và làm việc với MongoDB. Database MongoDB lưu dữ liệu người dùng và toàn bộ dữ liệu liên quan đến tủ trang phục.

Luồng xử lý tổng quát của hệ thống là: người dùng thao tác trên frontend, frontend gửi request qua REST API, backend kiểm tra JWT và quyền truy cập, controller xử lý nghiệp vụ, service phụ trợ được gọi khi cần, dữ liệu được đọc hoặc ghi qua Mongoose, sau đó backend trả JSON để frontend hiển thị. Kiến trúc này đủ gọn để triển khai và demo trong phạm vi đồ án, nhưng vẫn thể hiện rõ các lớp của một hệ thống phần mềm thực tế.

**<<Các API ngoài được dùng theo hướng hỗ trợ chứ không quyết định toàn bộ hệ thống. Groq hỗ trợ phân tích ảnh, sinh giải thích và một số gợi ý tự nhiên. OpenWeatherMap hoặc dịch vụ thời tiết tương đương cung cấp dữ liệu thời tiết. SMTP phục vụ gửi OTP quên mật khẩu. Google Calendar trong phạm vi đề tài là đường dẫn tạo sự kiện để người dùng thêm kế hoạch vào lịch cá nhân, không phải tích hợp OAuth Calendar hai chiều.>>**

## **<<6.2. Định hướng thuật toán gợi ý>>**

**<<Module gợi ý outfit được định hướng kết hợp hai hướng chính: Content-based Filtering và Rule-based Recommendation. Cách trình bày này giúp thuật toán gợi ý rõ ràng hơn, có thể kiểm thử được và không phụ thuộc hoàn toàn vào phản hồi của AI.>>**

**<<Content-based Filtering được sử dụng vì hệ thống có dữ liệu metadata chi tiết của từng trang phục. Mỗi món đồ được biểu diễn bằng các thuộc tính như `category`, `style`, `occasion`, `color_family`, `season`, `material`, `fit`, `length`, `warmth_level`, `hex_colors`, `detected_tags` và `last_worn_date`. Khi người dùng chọn một ngữ cảnh như đi làm, đi chơi, đi biển hoặc đá bóng, hệ thống chuyển ngữ cảnh đó thành một hồ sơ yêu cầu gồm loại trang phục cần ưu tiên, màu sắc phù hợp, mức độ thoáng/ấm, độ lịch sự, phong cách và các ràng buộc đặc thù. Sau đó, hệ thống so khớp metadata của từng item với hồ sơ yêu cầu để tính mức độ phù hợp.>>**

**<<Rule-based Recommendation được sử dụng để xử lý các luật nghiệp vụ rõ ràng mà mô hình học máy không cần quyết định. Ví dụ, trời nóng không nên ưu tiên áo khoác dày; đi biển nên ưu tiên áo thoáng và quần short; công sở nên ưu tiên món lịch sự, màu trung tính; tiệc công ty hoặc tiệc cưới nên tránh quần short; đá bóng nên ưu tiên áo thể thao, quần short thể thao và giày đá bóng hoặc giày futsal phù hợp mặt sân. Các luật này giúp hệ thống dễ kiểm thử, dễ giải thích và không bị phụ thuộc hoàn toàn vào AI.>>**

**<<Quy trình gợi ý outfit dự kiến gồm các bước sau. Trước hết, backend lấy danh sách trang phục của người dùng và chia theo vai trò phối đồ như phần trên, phần dưới, giày và áo khoác. Tiếp theo, hệ thống tạo các candidate outfit từ các nhóm item có thể phối được. Mỗi candidate được chấm điểm theo các tiêu chí gồm độ phù hợp dịp mặc, độ phù hợp thời tiết, độ hài hòa màu sắc, độ mới dựa trên lịch sử mặc và điểm phong thủy nếu người dùng bật tùy chọn. Cuối cùng, hệ thống chọn candidate có điểm tốt nhất hoặc gửi danh sách candidate đã lọc cho AI để viết giải thích tự nhiên.>>**

**<<Công thức scoring có thể điều chỉnh trong quá trình hiện thực, nhưng hướng tính điểm dự kiến là:>>**

```text
TotalScore =
  OccasionScore * 0.42
+ WeatherScore  * 0.24
+ ColorScore    * 0.22
+ RecencyScore  * 0.12
- RulePenalty
+ RuleBoost
```

**<<Khi người dùng bật yếu tố phong thủy, hệ thống có thể phân bổ thêm một phần trọng số cho FengShuiScore. Trường hợp này tổng điểm dự kiến tính theo hướng:>>**

```text
TotalScore =
  OccasionScore * 0.36
+ WeatherScore  * 0.22
+ ColorScore    * 0.20
+ RecencyScore  * 0.10
+ FengShuiScore * 0.12
- RulePenalty
+ RuleBoost
```

**<<Bảng sau trình bày ý nghĩa của các điểm thành phần.>>**

| Thành phần | Ý nghĩa |
| --- | --- |
| OccasionScore | Đo mức độ phù hợp của từng item với dịp mặc hoặc ngữ cảnh người dùng nhập |
| WeatherScore | Đo mức độ phù hợp với thời tiết như nóng, mưa, mát hoặc lạnh |
| ColorScore | Đánh giá độ hài hòa màu sắc giữa các món trong outfit |
| RecencyScore | Ưu tiên xoay vòng món chưa mặc gần đây, hạn chế lặp lại quá nhiều |
| FengShuiScore | Điểm bổ trợ khi người dùng bật gợi ý phong thủy |
| RulePenalty | Điểm trừ khi vi phạm luật rõ ràng, ví dụ đồ quá dày khi trời nóng |
| RuleBoost | Điểm cộng khi outfit đáp ứng tốt luật ngữ cảnh |

**<<AI trong hệ thống không thay thế thuật toán gợi ý. Vai trò chính của AI là phân tích metadata ban đầu từ ảnh, hỗ trợ diễn đạt lời giải thích tự nhiên và cá nhân hóa một số gợi ý. Việc chọn outfit vẫn dựa trên candidate, content-based matching, rule-based filtering và scoring để bảo đảm có logic rõ ràng khi kiểm thử và khi trình bày đồ án.>>**

## **<<6.3. Định hướng thuật toán dọn tủ>>**

**<<Chức năng dọn tủ được định hướng dựa trên cùng dữ liệu metadata nhưng mục tiêu khác với gợi ý outfit. Thay vì tìm outfit tốt nhất cho một dịp, dọn tủ tìm các nhóm item có nguy cơ làm tủ đồ kém hiệu quả. Hệ thống xét các tiêu chí như loại đồ, màu, phong cách, mùa, độ dài, form dáng, dịp mặc, chất liệu, trạng thái yêu thích và lịch sử mặc.>>**

**<<Một nguyên tắc quan trọng là không kết luận trùng lặp chỉ dựa trên một thuộc tính. Hai item cùng màu nhưng khác mùa, khác độ dài hoặc khác dịp mặc có thể bổ sung cho nhau. Ví dụ, quần dài màu xám dùng cho trời mát hoặc mưa lạnh, trong khi quần short màu xám dùng cho trời nóng hoặc hoạt động ngoài trời. Ngược lại, hai áo cùng màu, cùng style, cùng độ dài, cùng chất liệu và đều ít mặc thì có khả năng trùng vai trò cao hơn.>>**

**<<Kết quả dọn tủ cần có giải thích chi tiết và item so sánh. Giao diện dự kiến hiển thị nhóm cần xem lại, lý do, mức ưu tiên, hành động đề xuất và danh sách các item trong nhóm. Người dùng có thể bấm vào item để tick chọn, nhưng quyết định cuối cùng vẫn thuộc về người dùng. Hệ thống chỉ đóng vai trò phân tích hỗ trợ, không tự động xóa trang phục.>>**

## 6.4. Thiết kế dữ liệu

**<<Một số nhóm dữ liệu chính của hệ thống gồm User, WardrobeItem, Outfit, WearLog, WishlistItem, LookbookCollection, OutfitPlan, TryOnSession, StyleProfile, BodyProfile, Taxonomy và AuditLog. Trong phạm vi hiện tại, packing list được xử lý như kết quả sinh từ API dựa trên tủ đồ, chuyến đi và thời tiết; hệ thống chưa tách thành một collection lưu kế hoạch hành lý riêng.>>**

User lưu thông tin tài khoản, mật khẩu đã hash, vai trò, trạng thái, thông tin cá nhân và token reset mật khẩu. WardrobeItem là dữ liệu trung tâm, lưu ảnh trang phục và metadata như loại đồ, màu, mùa, chất liệu, phong cách, form dáng, độ dài, độ ấm, trạng thái yêu thích và ngày mặc gần nhất. Outfit lưu tập hợp món được phối, dịp mặc, điểm số và lời giải thích. WearLog lưu lịch sử người dùng mặc item hoặc outfit vào ngày nào. WishlistItem lưu món nên mua, lý do, mức ưu tiên và trạng thái. LookbookCollection lưu album outfit. OutfitPlan lưu kế hoạch mặc đồ tương lai và snapshot outfit. TryOnSession lưu phiên thử đồ AI. Taxonomy và AuditLog phục vụ quản trị.

# 7. Công nghệ dự kiến sử dụng

Frontend dự kiến sử dụng React, Vite, React Router, Axios, Tailwind CSS và lucide-react. React giúp xây dựng giao diện theo component, Vite hỗ trợ môi trường phát triển nhanh, React Router quản lý điều hướng, Axios gọi REST API, Tailwind CSS hỗ trợ xây dựng giao diện responsive và lucide-react cung cấp hệ icon nhất quán.

Backend dự kiến sử dụng Node.js, Express, Mongoose, JWT, bcrypt, multer, sharp, express-rate-limit và nodemailer. Node.js/Express phù hợp để xây dựng REST API. Mongoose giúp định nghĩa schema và thao tác MongoDB. JWT dùng cho xác thực, bcrypt dùng để hash mật khẩu, multer và sharp hỗ trợ upload/xử lý ảnh, express-rate-limit bảo vệ các endpoint nhạy cảm, còn nodemailer dùng cho gửi OTP khôi phục mật khẩu.

**<<Cơ sở dữ liệu sử dụng MongoDB hoặc MongoDB Atlas. Các tích hợp ngoài gồm Groq API cho các tác vụ AI ở mức ứng dụng, API thời tiết cho gợi ý theo điều kiện môi trường, SMTP email cho OTP và dịch vụ thử đồ AI như LightX tùy điều kiện API key/quota. Các dịch vụ này được gọi từ backend qua service layer để hệ thống dễ thay đổi cấu hình và dễ xử lý fallback.>>**

# 8. Phương pháp thực hiện

Đề tài được thực hiện theo hướng xây dựng phần mềm thực nghiệm. Trước hết, tiến hành khảo sát bài toán quản lý tủ trang phục cá nhân, xác định nhu cầu của người dùng và phân rã hệ thống thành các nhóm chức năng. Sau đó, phân tích yêu cầu chức năng và phi chức năng, xác định tác nhân, thiết kế cơ sở dữ liệu, thiết kế API và thiết kế giao diện.

Quá trình hiện thực được thực hiện theo từng module. Các module nền tảng như auth, hồ sơ người dùng, upload và tủ đồ được xây dựng trước vì đây là nguồn dữ liệu cho các chức năng sau. Sau khi có dữ liệu tủ đồ, hệ thống tiếp tục xây dựng module gợi ý outfit, rule engine, scoring, thời tiết và lịch sử outfit. Các chức năng wishlist, lịch mặc, lookbook, báo cáo, insight, packing list, dọn tủ, thử đồ AI và admin được phát triển sau để khai thác dữ liệu đã có.

Cuối cùng, hệ thống được kiểm thử theo các kịch bản người dùng, kiểm tra luồng API, kiểm tra build/lint, rà soát giao diện và viết tài liệu. Do đề tài có tích hợp API ngoài, quá trình kiểm thử cần chú ý thêm các tình huống provider lỗi, key hết hạn, quota hết hoặc phản hồi AI không đúng định dạng.

# 9. Yêu cầu chức năng dự kiến

| Mã | Nhóm chức năng | Mô tả ngắn |
| --- | --- | --- |
| F01 | Xác thực | Đăng ký, đăng nhập local, đăng nhập Google, quên mật khẩu, đổi mật khẩu, phân quyền |
| F02 | Hồ sơ | Quản lý thông tin cá nhân, hồ sơ phong cách và hồ sơ vóc dáng |
| F03 | Upload trang phục | Upload ảnh, phân tích metadata nháp, chỉnh sửa trước khi lưu |
| F04 | Tủ trang phục | Xem, lọc, tìm kiếm, sửa, xóa, yêu thích trang phục |
| F05 | Gợi ý outfit | **<<Gợi ý phối đồ theo dịp, thời tiết, lịch sử mặc, content-based filtering và rule-based scoring>>** |
| F06 | Đổi món trong outfit | Đổi áo, quần, giày hoặc món chưa phù hợp trong outfit |
| F07 | Lịch sử outfit | Lưu outfit, xem outfit đã tạo, đánh dấu yêu thích và đã mặc |
| F08 | Lịch mặc | Ghi nhận ngày nào đã mặc item/outfit nào |
| F09 | Wishlist | Gợi ý món nên mua theo khoảng trống tủ đồ và mục tiêu sử dụng |
| F10 | Lookbook | Lưu outfit vào album/bộ sưu tập |
| F11 | Báo cáo tủ đồ | Phân tích tổng thể tủ trang phục |
| F12 | Insight cá nhân | Đưa ra nhận xét cá nhân hóa dựa trên dữ liệu tủ đồ |
| F13 | Kế hoạch outfit | Lên lịch mặc đồ tương lai theo dự báo thời tiết |
| F14 | Packing list | Gợi ý outfit và checklist hành lý cho chuyến đi |
| F15 | Chấm điểm màu | Đánh giá độ hài hòa màu giữa các món |
| F16 | Dọn tủ | Phát hiện món trùng vai trò, món lâu không mặc, món lệch hồ sơ |
| F17 | Thử đồ AI | Thử trang phục trên ảnh người bằng provider AI |
| F18 | Admin | Theo dõi thống kê, user, lỗi provider và taxonomy |

# 10. Yêu cầu phi chức năng dự kiến

Hệ thống cần dễ sử dụng, giao diện rõ ràng, thao tác chính ít bước và phù hợp demo trên laptop. Các màn hình cần có thông báo trạng thái, thông báo lỗi và các nút thao tác dễ hiểu. Những chức năng như outfit, wishlist và cleanup cần có giải thích để người dùng hiểu vì sao hệ thống đề xuất như vậy.

Về bảo mật, mật khẩu phải được hash, API nghiệp vụ phải yêu cầu JWT, dữ liệu người dùng phải được lọc theo userId lấy từ token và API admin phải kiểm tra quyền admin. Các endpoint nhạy cảm như đăng nhập, đăng ký và quên mật khẩu cần có rate limiting cơ bản.

Về ổn định, hệ thống không được phụ thuộc hoàn toàn vào AI. Khi AI provider lỗi hoặc hết quota, backend cần có fallback rule/scoring để tiếp tục trả kết quả ở mức chấp nhận được. Về mở rộng, mã nguồn cần tách frontend/backend rõ ràng, backend tách route/controller/model/service để dễ bổ sung provider, rule hoặc chức năng mới.

# 11. Kế hoạch thực hiện dự kiến

| Giai đoạn | Thời gian dự kiến | Nội dung công việc |
| --- | --- | --- |
| Giai đoạn 1 | Tuần 1 tháng 09/2026 | Hoàn thiện đề cương, xác định phạm vi, phân tích yêu cầu và lập danh sách chức năng |
| Giai đoạn 2 | Tuần 2 tháng 09/2026 | Thiết kế kiến trúc, cơ sở dữ liệu, luồng API và giao diện tổng quan |
| Giai đoạn 3 | Tuần 3-4 tháng 09/2026 | Xây dựng auth, hồ sơ người dùng, upload ảnh và quản lý tủ trang phục |
| Giai đoạn 4 | Tuần 1-2 tháng 10/2026 | **<<Xây dựng gợi ý outfit, content-based filtering, rule-based scoring, thời tiết và lịch sử outfit>>** |
| Giai đoạn 5 | Tuần 3 tháng 10/2026 | Xây dựng lịch mặc, wishlist, lookbook, báo cáo và insight |
| Giai đoạn 6 | Tuần 4 tháng 10/2026 | Xây dựng kế hoạch outfit, packing list, chấm điểm màu và dọn tủ thông minh |
| Giai đoạn 7 | Tuần 1 tháng 11/2026 | Xây dựng admin dashboard, tích hợp thử đồ AI và hoàn thiện fallback |
| Giai đoạn 8 | Tuần 2 tháng 11/2026 | Kiểm thử, tối ưu UI/UX, rà soát lỗi tiếng Việt, lỗi dữ liệu và bảo mật cơ bản |
| Giai đoạn 9 | Tuần 3-4 tháng 11/2026 | Viết báo cáo, hoàn thiện tài liệu kỹ thuật, chuẩn bị slide và kịch bản demo |

Kế hoạch trên có thể điều chỉnh tùy theo lịch học, góp ý của giảng viên hướng dẫn và độ ổn định của các API tích hợp bên ngoài.

# 12. Kết quả dự kiến

Sau khi hoàn thành, đề tài dự kiến tạo ra một website quản lý tủ trang phục cá nhân có thể chạy demo cục bộ. Website có backend API phục vụ các luồng nghiệp vụ chính, cơ sở dữ liệu MongoDB lưu dữ liệu người dùng và dữ liệu tủ đồ, frontend trực quan để người dùng thao tác và các chức năng thông minh hỗ trợ gợi ý, phân tích, mua sắm, dọn tủ và thử đồ.

**<<Kết quả quan trọng của hệ thống là module gợi ý outfit có kết hợp Content-based Filtering, Rule-based Recommendation, scoring, thời tiết và AI ở mức hỗ trợ giải thích. Ngoài ra, các chức năng wishlist, packing list, report, insight, cleanup và admin giúp hệ thống có chiều sâu hơn một ứng dụng CRUD thông thường.>>**

# 13. Tiêu chí đánh giá dự kiến

Đề tài có thể được đánh giá theo mức độ hoàn thiện chức năng, tính hợp lý của thiết kế cơ sở dữ liệu, tính rõ ràng của kiến trúc frontend/backend, khả năng tích hợp AI và API thời tiết ở mức ứng dụng, chất lượng thuật toán gợi ý, khả năng giải thích kết quả, trải nghiệm người dùng, tính ổn định khi demo và bảo mật cơ bản.

**<<Bên cạnh đó, tài liệu và báo cáo cũng là tiêu chí quan trọng. Nội dung trình bày cần thống nhất với project, không đưa công nghệ hoặc model chưa có vào phần hiện thực, mô tả rõ phạm vi AI, nêu được thuật toán gợi ý cụ thể và thể hiện được quá trình phân tích thiết kế hệ thống.>>**

# 14. Rủi ro và hướng xử lý

| Rủi ro | Ảnh hưởng | Hướng xử lý dự kiến |
| --- | --- | --- |
| AI provider hết quota hoặc lỗi | Không phân tích/gợi ý được bằng AI | Xây dựng fallback rule/scoring, không để luồng chính phụ thuộc tuyệt đối vào AI |
| AI nhận diện sai metadata | Gợi ý outfit chưa chính xác | Cho phép người dùng chỉnh metadata trước/sau khi lưu |
| API thời tiết lỗi | Kế hoạch outfit và packing thiếu dữ liệu thời tiết | Dùng dữ liệu mặc định hoặc thông báo rõ trạng thái thời tiết không khả dụng |
| Dữ liệu tủ đồ quá ít | Gợi ý không đa dạng | Hiển thị cảnh báo thiếu món và liên kết sang wishlist |
| UI có nhiều chức năng dễ rối | Trải nghiệm người dùng giảm | Thiết kế sidebar rõ ràng, gom chức năng theo ngữ cảnh, tối ưu responsive |
| Tích hợp thử đồ AI không ổn định | Demo chức năng thử đồ khó bảo đảm | Xem thử đồ AI là chức năng mở rộng, có fallback demo và giải thích giới hạn |

# 15. Tính mới và ý nghĩa thực tiễn

Đề tài có ý nghĩa thực tiễn vì giúp người dùng chuyển tủ trang phục cá nhân thành dữ liệu có cấu trúc. Khi dữ liệu đã được chuẩn hóa, hệ thống có thể hỗ trợ nhiều quyết định hằng ngày như chọn outfit, mua sắm, chuẩn bị hành lý, đánh giá độ cân bằng tủ đồ và dọn bớt món không còn phù hợp. Đây là hướng ứng dụng gần gũi, dễ demo và có khả năng phát triển thành sản phẩm thực tế.

**<<Tính mới của đề tài nằm ở việc kết hợp nhiều lớp xử lý trong cùng một hệ thống: metadata trang phục, Content-based Filtering, Rule-based Recommendation, scoring, lịch sử mặc, thời tiết, wishlist, cleanup và AI giải thích. Hệ thống không chỉ lưu quần áo mà còn đưa ra lý do, cảnh báo và gợi ý cải thiện tủ đồ.>>**

Về mặt học thuật và kỹ thuật, đề tài giúp vận dụng tổng hợp nhiều kiến thức của ngành Công nghệ thông tin như phân tích yêu cầu, thiết kế cơ sở dữ liệu, xây dựng REST API, xác thực, phân quyền, upload ảnh, tích hợp API ngoài, xử lý lỗi, thiết kế UI/UX và viết tài liệu hệ thống.

# 16. Kết luận đề cương

**<<Đề tài "Xây dựng hệ thống quản lý tủ trang phục thông minh" có tính ứng dụng thực tế, phạm vi phù hợp với đồ án tốt nghiệp ngành Công nghệ thông tin và có đủ chiều sâu để thể hiện năng lực xây dựng hệ thống phần mềm. Trọng tâm của đề tài là xây dựng một web app quản lý tủ trang phục cá nhân, kết hợp AI ở mức ứng dụng với Content-based Filtering, Rule-based Recommendation, scoring, thời tiết và dữ liệu lịch sử để đưa ra gợi ý có giải thích.>>**

Sản phẩm dự kiến sau khi hoàn thành có thể phục vụ demo rõ ràng, có nhiều luồng nghiệp vụ liên kết với nhau và có tài liệu kỹ thuật đầy đủ để trình bày trước giảng viên hướng dẫn, Khoa và hội đồng bảo vệ.

\newpage

# XÁC NHẬN

Quy Nhơn, ngày ...... tháng ...... năm 2026

\vspace{1cm}

| GIẢNG VIÊN HƯỚNG DẪN | SINH VIÊN THỰC HIỆN |
| --- | --- |
| Ký và ghi rõ họ tên | Ký và ghi rõ họ tên |
|  |  |
|  |  |
| ThS. Võ Thị Mỹ | Nguyễn Văn Dũng |
