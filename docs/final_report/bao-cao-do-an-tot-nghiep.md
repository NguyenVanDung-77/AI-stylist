---
title: "Xây dựng hệ thống quản lý tủ trang phục thông minh"
author: "Nguyễn Văn Dũng"
date: "2026"
lang: "vi-VN"
documentclass: report
geometry: margin=2.5cm
toc: true
numbersections: true
---

\newpage

# THÔNG TIN ĐỒ ÁN

| Nội dung | Thông tin |
| --- | --- |
| Họ và tên sinh viên | Nguyễn Văn Dũng |
| Mã sinh viên | 4551190009 |
| Khoa | Công nghệ thông tin |
| Trường | Trường Đại học Quy Nhơn |
| Tên đề tài | Xây dựng hệ thống quản lý tủ trang phục thông minh |
| Giảng viên hướng dẫn | ThS. Võ Thị Mỹ |

\newpage

# LỜI CAM ĐOAN

Em xin cam đoan đồ án tốt nghiệp với đề tài "Xây dựng hệ thống quản lý tủ trang phục thông minh" là kết quả nghiên cứu, phân tích, thiết kế và xây dựng hệ thống do bản thân em thực hiện dưới sự hướng dẫn của giảng viên hướng dẫn. Các nội dung trình bày trong báo cáo được tổng hợp từ quá trình triển khai project thực tế, mã nguồn hiện có và các kiến thức nền tảng đã học trong quá trình đào tạo tại Khoa Công nghệ thông tin, Trường Đại học Quy Nhơn.

Em cam đoan các chức năng, kiến trúc, mô hình dữ liệu, API và quy trình xử lý được mô tả trong báo cáo bám theo project hiện tại. Những phần đánh giá, hạn chế và hướng phát triển được trình bày dựa trên tình trạng thực tế của hệ thống tại thời điểm hoàn thiện báo cáo. Những tài liệu tham khảo về công nghệ, thư viện và nền tảng được ghi rõ trong phần tài liệu tham khảo ở cuối báo cáo.

Em xin chịu trách nhiệm về tính trung thực của nội dung báo cáo này.

\newpage

# LỜI CẢM ƠN

Trong quá trình thực hiện đồ án tốt nghiệp, em đã nhận được sự hướng dẫn, hỗ trợ và góp ý quý báu từ giảng viên, nhà trường, gia đình và bạn bè. Trước hết, em xin gửi lời cảm ơn chân thành đến cô ThS. Võ Thị Mỹ, giảng viên hướng dẫn, đã định hướng đề tài, góp ý về phạm vi chức năng, cách trình bày nội dung và hỗ trợ em trong quá trình hoàn thiện đồ án.

Em xin cảm ơn quý thầy cô Khoa Công nghệ thông tin, Trường Đại học Quy Nhơn đã truyền đạt cho em nền tảng kiến thức về lập trình web, cơ sở dữ liệu, phân tích thiết kế hệ thống, công nghệ phần mềm và tư duy giải quyết vấn đề. Những kiến thức đó là cơ sở quan trọng để em có thể xây dựng một hệ thống có nhiều thành phần như xác thực, quản lý dữ liệu, upload ảnh, tích hợp trí tuệ nhân tạo, gợi ý outfit, báo cáo thống kê và thử đồ ảo.

Em cũng xin cảm ơn gia đình và bạn bè đã động viên, tạo điều kiện và hỗ trợ em trong suốt quá trình học tập cũng như thực hiện đồ án. Mặc dù đã cố gắng hoàn thiện hệ thống và báo cáo một cách nghiêm túc, đồ án vẫn khó tránh khỏi thiếu sót. Em rất mong nhận được ý kiến đóng góp từ quý thầy cô để có thể tiếp tục cải thiện sản phẩm trong tương lai.

\newpage

# TÓM TẮT

Đồ án "Xây dựng hệ thống quản lý tủ trang phục thông minh" tập trung giải quyết bài toán quản lý quần áo cá nhân theo hướng số hóa và cá nhân hóa. Thay vì để người dùng chỉ lưu ảnh trang phục rời rạc, hệ thống tổ chức mỗi món đồ thành một bản ghi có metadata như loại trang phục, nhóm màu, họa tiết, mùa, dịp mặc, chất liệu, phong cách, form dáng, độ dài và mức giữ ấm. Trên nền dữ liệu đó, hệ thống có thể hỗ trợ người dùng tìm kiếm, lọc, phối outfit, theo dõi lịch mặc, phân tích tủ đồ, nhận diện khoảng trống mua sắm và dọn tủ một cách có cơ sở.

Project được xây dựng theo mô hình web full-stack. Backend sử dụng Node.js, Express.js và MongoDB thông qua Mongoose. Frontend sử dụng React, Vite, React Router, Axios, Tailwind CSS và lucide-react. Hệ thống có cơ chế xác thực bằng tài khoản local hoặc Google, phân quyền user/admin bằng JWT, upload ảnh bằng multer, lưu ảnh local trong thư mục `backend/uploads`, tích hợp Groq cho phân tích ảnh và giải thích outfit, tích hợp dữ liệu thời tiết, hỗ trợ email OTP cho chức năng quên mật khẩu, đồng thời có lớp fallback rule engine để những chức năng quan trọng vẫn hoạt động khi API AI bên ngoài không khả dụng.

Các chức năng chính đã được hiện thực gồm đăng ký/đăng nhập, onboarding, quản lý hồ sơ cá nhân, quản lý tủ đồ, upload và phân tích trang phục bằng AI, gợi ý outfit theo dịp và thời tiết, lưu lịch sử outfit, lập kế hoạch outfit, ghi lịch mặc, danh sách cần mua, lookbook, báo cáo tủ đồ, insight cá nhân, chấm điểm phối màu, lập danh sách hành lý, dọn tủ thông minh, thử đồ ảo và trang quản trị. Hệ thống không chỉ phục vụ việc lưu trữ dữ liệu mà còn khai thác dữ liệu để đưa ra các nhận xét như món nào ít dùng, nhóm đồ nào bị trùng vai trò, tủ đồ thiếu loại món gì, outfit nào phù hợp với thời tiết hoặc dịp mặc nào.

Kết quả của đồ án là một ứng dụng web có thể chạy ở môi trường phát triển local, có backend và frontend tách biệt, có cơ sở dữ liệu MongoDB, có API rõ ràng, có giao diện trực quan và có nhiều chức năng thông minh phục vụ bài toán quản lý tủ trang phục cá nhân. Báo cáo cũng chỉ ra các hạn chế còn tồn tại như chưa có bộ kiểm thử tự động hoàn chỉnh, chưa có lưu trữ ảnh cloud chính thức, chưa có refresh token, chất lượng AI phụ thuộc API key và thử đồ ảo phụ thuộc nhà cung cấp bên ngoài.

Từ khóa: quản lý tủ đồ, outfit recommendation, React, Node.js, Express.js, MongoDB, JWT, AI Stylist, virtual try-on.

\newpage

# ABSTRACT

The graduation project "Building an Intelligent Wardrobe Management System" aims to solve the problem of personal clothing organization through digitization and contextual recommendation. Instead of storing clothing photos as isolated images, the system models each wardrobe item with structured metadata such as category, color family, pattern, season, occasion, material, style, fit, length and warmth level. Based on this data layer, the application supports wardrobe browsing, filtering, outfit recommendation, wear history tracking, wardrobe analysis, shopping suggestion and intelligent wardrobe cleanup.

The project is implemented as a full-stack web application. The backend is built with Node.js, Express.js and MongoDB through Mongoose, while the frontend is developed with React, Vite, React Router, Axios, Tailwind CSS and lucide-react. The system supports local email/password authentication and Google login, JWT-based authorization, user/admin role separation, image upload via multer, local upload storage, Groq-powered image analysis and outfit explanation, weather-aware recommendation, password reset via email OTP and rule-based fallback logic when external AI services are unavailable.

The implemented features include authentication, onboarding, profile management, wardrobe management, AI-assisted clothing upload, outfit recommendation, outfit history, outfit planning, wear log, wishlist, lookbook, wardrobe report, personal insight, color harmony scoring, packing list generation, intelligent wardrobe cleanup, virtual try-on and admin dashboard. The project demonstrates how personal wardrobe data can be transformed into useful decisions, such as identifying duplicate items, detecting wardrobe gaps, selecting weather-aware outfits and recommending items to buy next.

The final result is a working local web application with separated frontend and backend, MongoDB persistence, clear REST APIs, responsive user interface and multiple intelligent features related to wardrobe management. The report also discusses existing limitations, including the absence of a complete automated test suite, local-only file storage, lack of refresh-token flow, dependency on external AI keys and provider-dependent virtual try-on quality.

Keywords: wardrobe management, outfit recommendation, React, Node.js, Express.js, MongoDB, JWT, AI Stylist, virtual try-on.

\newpage

# DANH MỤC TỪ VIẾT TẮT

| Từ viết tắt | Ý nghĩa | Diễn giải trong đồ án |
| --- | --- | --- |
| AI | Artificial Intelligence | Trí tuệ nhân tạo, dùng cho phân tích ảnh, giải thích outfit, gợi ý mua sắm và hỗ trợ dọn tủ |
| API | Application Programming Interface | Giao diện lập trình ứng dụng giữa frontend và backend |
| CRUD | Create, Read, Update, Delete | Nhóm thao tác tạo, đọc, cập nhật và xóa dữ liệu |
| ERD | Entity Relationship Diagram | Sơ đồ quan hệ dữ liệu |
| HTTP | HyperText Transfer Protocol | Giao thức trao đổi request/response của ứng dụng web |
| dHash | Difference Hash | Dấu vân tay ảnh 64-bit dùng để so ảnh local rất giống trong dọn tủ |
| JSON | JavaScript Object Notation | Định dạng dữ liệu trao đổi giữa client và server |
| JWT | JSON Web Token | Token xác thực người dùng |
| LLM | Large Language Model | Mô hình ngôn ngữ lớn, trong project được gọi qua Groq |
| MVP | Minimum Viable Product | Phiên bản sản phẩm khả dụng ở phạm vi đồ án |
| ODM | Object Data Modeling | Lớp ánh xạ dữ liệu object với MongoDB, trong project là Mongoose |
| OTP | One-Time Password | Mã xác nhận một lần dùng cho quên mật khẩu |
| REST | Representational State Transfer | Phong cách thiết kế API dựa trên tài nguyên |
| SPA | Single Page Application | Ứng dụng web một trang, frontend điều hướng bằng React Router |
| UI | User Interface | Giao diện người dùng |
| UX | User Experience | Trải nghiệm người dùng |

\newpage

# DANH MỤC HÌNH

Các sơ đồ của báo cáo được tách riêng trong file `docs/final_report/so-do-plantuml.md`. Khi xuất DOCX, sinh viên có thể render từng block PlantUML thành ảnh rồi chèn vào vị trí tương ứng trong báo cáo chính.

| Mã hình | Tên hình | File chứa mã sơ đồ |
| --- | --- | --- |
| Hình 3.1 | Sơ đồ Use Case tổng quát | `docs/final_report/so-do-plantuml.md` |
| Hình 3.2 | Sơ đồ Use Case quản lý tài khoản và hồ sơ | `docs/final_report/so-do-plantuml.md` |
| Hình 3.3 | Sơ đồ Use Case quản lý tủ đồ | `docs/final_report/so-do-plantuml.md` |
| Hình 3.4 | Sơ đồ Use Case gợi ý outfit và lịch mặc | `docs/final_report/so-do-plantuml.md` |
| Hình 3.5 | Sơ đồ kiến trúc tổng quát | `docs/final_report/so-do-plantuml.md` |
| Hình 3.6 | Sơ đồ dữ liệu tổng quát | `docs/final_report/so-do-plantuml.md` |
| Hình 3.7 | Activity upload và lưu trang phục | `docs/final_report/so-do-plantuml.md` |
| Hình 3.8 | Sequence đăng ký tài khoản local | `docs/final_report/so-do-plantuml.md` |
| Hình 3.9 | Sequence đăng nhập Google | `docs/final_report/so-do-plantuml.md` |
| Hình 3.10 | Sequence gợi ý outfit | `docs/final_report/so-do-plantuml.md` |
| Hình 3.11 | Sequence đổi món trong outfit | `docs/final_report/so-do-plantuml.md` |
| Hình 3.12 | Sequence gợi ý cần mua | `docs/final_report/so-do-plantuml.md` |
| Hình 3.13 | Sequence dọn tủ thông minh | `docs/final_report/so-do-plantuml.md` |
| Hình 3.14 | Sequence thử đồ ảo | `docs/final_report/so-do-plantuml.md` |
| Hình 3.15 | Activity lập kế hoạch outfit | `docs/final_report/so-do-plantuml.md` |
| Hình 3.16 | Sequence báo cáo và insight cá nhân | `docs/final_report/so-do-plantuml.md` |
| Hình 3.17 | Sequence quản trị hệ thống | `docs/final_report/so-do-plantuml.md` |

\newpage

# DANH MỤC BẢNG

| Mã bảng | Tên bảng |
| --- | --- |
| Bảng 2.1 | Công nghệ backend sử dụng trong project |
| Bảng 2.2 | Công nghệ frontend sử dụng trong project |
| Bảng 3.1 | Danh sách tác nhân |
| Bảng 3.2 | Yêu cầu chức năng |
| Bảng 3.3 | Yêu cầu phi chức năng |
| Bảng 3.4 | Đặc tả Use Case đăng nhập local |
| Bảng 3.5 | Đặc tả Use Case upload trang phục |
| Bảng 3.6 | Đặc tả Use Case gợi ý outfit |
| Bảng 3.7 | Đặc tả Use Case dọn tủ thông minh |
| Bảng 3.8 | Thiết kế API backend |
| Bảng 3.9 | Thiết kế các collection chính |
| Bảng 4.1 | Cấu trúc thư mục project |
| Bảng 4.2 | Các route frontend |
| Bảng 4.3 | Các model dữ liệu trong backend |
| Bảng 5.1 | Kịch bản kiểm thử chức năng |
| Bảng 5.2 | Kịch bản kiểm thử API |
| Bảng 5.3 | Đánh giá hệ thống |

\newpage

# GHI CHÚ VỀ MỤC LỤC

File Markdown này đã có cấu trúc heading theo chuẩn để Pandoc tự tạo mục lục khi xuất DOCX. Lệnh khuyến nghị:

```bash
pandoc docs/final_report/bao-cao-do-an-tot-nghiep.md -o docs/final_report/bao-cao-do-an-tot-nghiep.docx --toc --number-sections
```

Trong bản DOCX, mục lục có thể được cập nhật lại bằng chức năng Update Table của Microsoft Word nếu cần hiển thị số trang chính xác sau khi chèn hình.

\newpage

# PHẦN MỞ ĐẦU

## 1. Bối cảnh hình thành đề tài

Trong đời sống hằng ngày, trang phục không chỉ phục vụ nhu cầu che chắn cơ thể mà còn thể hiện thói quen, hoàn cảnh, cá tính và mức độ chỉn chu của mỗi người. Tuy nhiên, khi số lượng quần áo tăng lên, việc ghi nhớ mình đang có những món gì, món nào hợp với món nào, món nào lâu chưa mặc, tủ đồ đang thiếu gì hoặc có đang mua trùng phong cách hay không trở thành một bài toán thực tế. Người dùng thường ra quyết định dựa trên trí nhớ và cảm tính, dẫn đến tình trạng mua thêm đồ nhưng vẫn khó phối, có nhiều món trùng màu hoặc trùng vai trò, trong khi lại thiếu các món nền tảng như giày, quần trung tính, áo khoác mỏng hoặc đồ chuyên dụng cho từng ngữ cảnh.

Sự phát triển của các ứng dụng web, cơ sở dữ liệu NoSQL và các dịch vụ AI giúp bài toán quản lý tủ đồ có thể được tiếp cận theo hướng thông minh hơn. Một món đồ sau khi được upload không chỉ là ảnh mà có thể trở thành một đối tượng dữ liệu có đặc trưng rõ ràng. Khi có đủ metadata, hệ thống có thể phân tích tủ đồ theo màu sắc, mùa, dịp mặc, phong cách, lịch sử sử dụng và mức độ trùng lặp. Từ đó, hệ thống có thể gợi ý outfit phù hợp với thời tiết, nhắc người dùng chuẩn bị thêm món còn thiếu hoặc hỗ trợ dọn tủ trên cơ sở so sánh cụ thể.

Đề tài này được xây dựng từ nhu cầu đó. Hệ thống hướng đến một trải nghiệm gần gũi: người dùng upload ảnh quần áo, kiểm tra thông tin AI gợi ý, lưu vào tủ đồ và sử dụng nhiều tính năng xoay quanh chính dữ liệu cá nhân của mình. Điểm quan trọng của project không nằm ở việc tạo ra một mô hình AI hoàn toàn mới, mà nằm ở cách kết hợp dữ liệu tủ đồ, rule engine, scoring, API AI, thời tiết, lịch mặc và giao diện người dùng thành một hệ thống hoàn chỉnh, có thể demo và mở rộng.

## 2. Lý do chọn đề tài

Đề tài quản lý tủ trang phục thông minh có tính ứng dụng cao vì bài toán xuất hiện trong sinh hoạt của hầu hết mọi người. Người dùng có thể có ít hoặc nhiều quần áo, nhưng nhu cầu chọn đồ phù hợp với thời tiết, hoàn cảnh và phong cách cá nhân luôn tồn tại. Một hệ thống hỗ trợ quản lý tủ đồ nếu được thiết kế tốt sẽ giúp người dùng tiết kiệm thời gian, hạn chế mua sắm thiếu định hướng, tận dụng tốt hơn các món đang có và cải thiện chất lượng phối đồ.

Về mặt kỹ thuật, đề tài phù hợp với phạm vi đồ án tốt nghiệp ngành Công nghệ thông tin vì bao gồm nhiều mảng kiến thức có liên hệ chặt chẽ: phát triển frontend bằng React, xây dựng backend REST API bằng Node.js/Express, lưu trữ dữ liệu bằng MongoDB, xác thực người dùng bằng JWT, upload file bằng multer, tích hợp dịch vụ AI, thiết kế rule engine, phân tích dữ liệu cá nhân, phân quyền admin và tổ chức giao diện cho nhiều luồng nghiệp vụ. Hệ thống không chỉ dừng ở CRUD cơ bản mà còn khai thác dữ liệu đã lưu để tạo ra giá trị gợi ý.

Ngoài ra, đề tài có khả năng mở rộng tốt. Sau phiên bản hiện tại, hệ thống có thể phát triển thành ứng dụng mobile, tích hợp lưu trữ ảnh cloud, đồng bộ đa thiết bị, cải thiện thuật toán gợi ý, thêm mô hình nhận diện ảnh riêng, mở rộng thử đồ ảo hoặc kết nối với các nền tảng mua sắm. Vì vậy, project vừa phù hợp để hoàn thiện trong phạm vi đồ án, vừa có hướng phát triển thực tế sau này.

## 3. Mục tiêu tổng quát

Mục tiêu tổng quát của đồ án là xây dựng một ứng dụng web quản lý tủ trang phục cá nhân có khả năng lưu trữ, phân loại, phân tích và gợi ý thông minh dựa trên dữ liệu trang phục của người dùng. Hệ thống cần hỗ trợ người dùng số hóa tủ đồ, quản lý metadata từng món, phối outfit theo ngữ cảnh, theo dõi lịch mặc, nhận diện khoảng trống trong tủ đồ, dọn tủ hợp lý và thử đồ ảo ở mức tích hợp provider.

## 4. Mục tiêu cụ thể

Ở cấp độ chức năng, hệ thống cần hỗ trợ đầy đủ vòng đời sử dụng của tủ đồ cá nhân. Người dùng bắt đầu bằng việc tạo tài khoản, hoàn tất onboarding, upload ảnh trang phục, kiểm tra metadata và lưu vào tủ đồ. Sau đó, họ có thể tìm kiếm, lọc, chỉnh sửa, đánh dấu yêu thích hoặc xóa món. Khi cần chọn trang phục, người dùng chọn dịp mặc hoặc nhập ngữ cảnh cụ thể để hệ thống tạo outfit dựa trên các món có sẵn.

Ở cấp độ dữ liệu, hệ thống cần tổ chức các entity có quan hệ rõ ràng. User là chủ thể chính. WardrobeItem là dữ liệu nền tảng. Outfit, WearLog, WishlistItem, OutfitPlan, LookbookCollection và TryOnSession khai thác dữ liệu nền tảng theo các hướng khác nhau. Các model StyleProfile và BodyProfile lưu thông tin cá nhân hóa, còn Taxonomy và AuditLog phục vụ quản trị.

Ở cấp độ kỹ thuật, hệ thống cần có API rõ ràng, bảo vệ dữ liệu theo userId, phân quyền admin, xử lý lỗi API bên ngoài, tránh lưu dữ liệu sai khi AI không chắc chắn, và có giao diện đủ trực quan để người dùng thao tác nhiều chức năng mà không cảm thấy rời rạc.

## 5. Phạm vi thực hiện

Phạm vi hiện tại của đồ án là một ứng dụng web chạy ở môi trường phát triển local. Backend mặc định chạy trên cổng 5000, frontend chạy bằng Vite trên cổng 5173. Cơ sở dữ liệu sử dụng MongoDB, ảnh upload được lưu ở thư mục local `backend/uploads` và được phục vụ qua route static `/uploads`. Hệ thống có tích hợp các dịch vụ bên ngoài như Groq, Google Identity, SMTP, weather client và provider thử đồ ảo, nhưng luôn có một số cơ chế fallback để chức năng chính không phụ thuộc tuyệt đối vào AI.

Đồ án chưa triển khai ứng dụng mobile native, chưa có lưu trữ ảnh cloud chính thức trong mã nguồn hiện tại, chưa có quy trình CI/CD đầy đủ và chưa có bộ kiểm thử tự động bao phủ toàn hệ thống. Các giới hạn này được xem là phạm vi hợp lý của phiên bản đồ án, đồng thời là cơ sở cho hướng phát triển trong chương cuối.

\newpage

# CHƯƠNG 1. TỔNG QUAN ĐỀ TÀI

## 1.1. Đặt vấn đề

Tủ trang phục cá nhân là một dạng dữ liệu có tính lặp lại, biến đổi theo thời gian và chịu ảnh hưởng bởi ngữ cảnh sử dụng. Một chiếc áo không chỉ có tên và ảnh; nó còn có màu sắc, chất liệu, độ dày, phong cách, mùa phù hợp, dịp mặc phù hợp, mức độ dễ phối và tần suất sử dụng. Khi người dùng không quản lý những thông tin này, việc chọn đồ thường trở thành quá trình thử sai. Người dùng có thể mất nhiều thời gian mỗi sáng để chọn outfit, hoặc mua thêm món mới nhưng sau đó vẫn không biết phối với các món đã có.

Trong bối cảnh đó, một hệ thống quản lý tủ đồ thông minh cần làm được nhiều hơn việc lưu danh sách quần áo. Hệ thống cần biến tủ đồ thành dữ liệu có cấu trúc, sau đó khai thác dữ liệu này cho các quyết định thực tế. Ví dụ, khi người dùng chọn dịp "đá bóng", nếu tủ đồ hiện tại chỉ có áo thường ngày và quần short casual, hệ thống có thể vẫn chọn outfit thoáng mát nhất trong tủ, nhưng đồng thời nên nhắc rằng để đá bóng an toàn và hiệu quả hơn, người dùng nên chuẩn bị giày đá bóng hoặc futsal, áo đá bóng và quần short thể thao chuyên dụng. Đây là sự khác biệt giữa một hệ thống chỉ ghép đồ và một hệ thống hiểu ngữ cảnh.

Bài toán quản lý tủ đồ cũng liên quan đến tối ưu hóa tài sản cá nhân. Người dùng thường có xu hướng mua các món giống nhau vì cảm thấy dễ mặc, nhưng nếu tủ đồ quá nhiều món cùng màu, cùng style và cùng vai trò thì khả năng phối đồ không tăng tương ứng. Ngược lại, có những trường hợp trùng màu nhưng không nên xem là thừa, chẳng hạn một quần dài màu xám và một quần short màu xám phục vụ thời tiết, mùa và hoàn cảnh khác nhau. Vì vậy, phân tích tủ đồ cần xét đồng thời nhiều tiêu chí, không chỉ dựa trên một thuộc tính đơn lẻ.

## 1.2. Lý do chọn đề tài

Đề tài được chọn vì có sự giao nhau giữa nhu cầu đời sống và năng lực kỹ thuật của một hệ thống phần mềm hiện đại. Về phía người dùng, việc quản lý tủ đồ giúp giảm thời gian chọn trang phục, tránh mua sắm thiếu định hướng và tận dụng tốt hơn các món đang có. Về phía kỹ thuật, bài toán yêu cầu thiết kế dữ liệu, xây dựng API, xử lý file ảnh, xác thực người dùng, tích hợp AI, thiết kế thuật toán gợi ý, phân tích thống kê và tối ưu giao diện cho nhiều luồng sử dụng.

Một lý do quan trọng khác là bài toán đủ rộng để thể hiện tư duy kỹ thuật phần mềm. Nếu chỉ xây dựng một trang CRUD quản lý quần áo, đồ án sẽ chưa thể hiện được chiều sâu. Project hiện tại mở rộng từ dữ liệu trang phục sang outfit, lịch mặc, wishlist, lookbook, báo cáo, insight, dọn tủ, thử đồ ảo và admin dashboard. Mỗi module có vai trò riêng nhưng vẫn liên kết qua dữ liệu chung, tạo thành một hệ thống tương đối hoàn chỉnh.

Đề tài cũng phù hợp với xu hướng cá nhân hóa trong phần mềm. Người dùng ngày càng mong muốn ứng dụng hiểu dữ liệu cá nhân và hỗ trợ ra quyết định, thay vì chỉ cung cấp form nhập liệu. Với project này, cá nhân hóa được thể hiện qua hồ sơ phong cách, hồ sơ vóc dáng, lịch sử mặc, thời tiết địa phương, dịp mặc và các cảnh báo khoảng trống tủ đồ.

## 1.3. Mục tiêu của đề tài

### 1.3.1. Mục tiêu tổng quát

Mục tiêu tổng quát là xây dựng một hệ thống web quản lý tủ trang phục thông minh, trong đó người dùng có thể số hóa tủ đồ, quản lý metadata, nhận gợi ý outfit, theo dõi lịch sử mặc, phân tích tủ đồ và sử dụng một số chức năng AI hỗ trợ như phân tích ảnh, giải thích gợi ý, gợi ý mua sắm, dọn tủ và thử đồ ảo.

### 1.3.2. Mục tiêu cụ thể

Ở cấp độ chức năng, hệ thống cần hỗ trợ đầy đủ vòng đời sử dụng của tủ đồ cá nhân. Người dùng bắt đầu bằng việc tạo tài khoản, hoàn tất onboarding, upload ảnh trang phục, kiểm tra metadata và lưu vào tủ đồ. Sau đó, họ có thể tìm kiếm, lọc, chỉnh sửa, đánh dấu yêu thích hoặc xóa món. Khi cần chọn trang phục, người dùng chọn dịp mặc hoặc nhập ngữ cảnh cụ thể để hệ thống tạo outfit dựa trên các món có sẵn.

Ở cấp độ dữ liệu, hệ thống cần tổ chức các entity có quan hệ rõ ràng. User là chủ thể chính. WardrobeItem là dữ liệu nền tảng. Outfit, WearLog, WishlistItem, OutfitPlan, LookbookCollection và TryOnSession khai thác dữ liệu nền tảng theo các hướng khác nhau. Các model StyleProfile và BodyProfile lưu thông tin cá nhân hóa, còn Taxonomy và AuditLog phục vụ quản trị.

Ở cấp độ kỹ thuật, hệ thống cần có API rõ ràng, bảo vệ dữ liệu theo userId, phân quyền admin, xử lý lỗi API bên ngoài, tránh lưu dữ liệu sai khi AI không chắc chắn, và có giao diện đủ trực quan để người dùng thao tác nhiều chức năng mà không cảm thấy rời rạc.

## 1.4. Đối tượng và phạm vi nghiên cứu

Đối tượng nghiên cứu của đồ án là bài toán quản lý tủ trang phục cá nhân và các kỹ thuật xây dựng một hệ thống web hỗ trợ bài toán này. Nội dung nghiên cứu bao gồm cách biểu diễn metadata trang phục, cách thiết kế REST API, cách lưu trữ dữ liệu bằng MongoDB, cách tích hợp AI vào quy trình upload và gợi ý, cách tính điểm outfit, cách khai thác lịch sử mặc, cách nhận diện trùng lặp trong tủ đồ và cách tổ chức giao diện người dùng cho ứng dụng quản lý cá nhân.

Phạm vi triển khai là một ứng dụng web gồm backend và frontend. Backend được đặt trong thư mục `backend`, sử dụng CommonJS, Express.js và Mongoose. Frontend được đặt trong thư mục `frontend`, sử dụng React/Vite. Hệ thống không triển khai mobile app native và không triển khai cloud storage trong mã nguồn hiện tại. Các API bên ngoài được gọi qua service riêng và cần cấu hình qua file `.env`.

## 1.5. Phương pháp nghiên cứu

Phương pháp thực hiện đồ án kết hợp giữa khảo sát bài toán, phân tích yêu cầu, thiết kế hệ thống, hiện thực chức năng và kiểm thử thủ công. Ở giai đoạn đầu, bài toán được phân rã thành các nhóm chức năng chính: tài khoản, tủ đồ, gợi ý outfit, lịch mặc, wishlist, báo cáo, dọn tủ, thử đồ và quản trị. Sau đó, các entity dữ liệu được xác định để tránh thiết kế chức năng rời rạc.

Trong giai đoạn thiết kế, project lựa chọn kiến trúc frontend/backend tách biệt để phù hợp với mô hình SPA gọi REST API. Backend chịu trách nhiệm xác thực, xử lý nghiệp vụ, truy vấn MongoDB, gọi dịch vụ AI và trả JSON cho frontend. Frontend chịu trách nhiệm trải nghiệm người dùng, điều hướng, hiển thị dữ liệu, quản lý state cục bộ và gửi request qua Axios.

Trong giai đoạn hiện thực, mỗi chức năng được xây dựng theo luồng hoàn chỉnh từ giao diện đến API và database. Với các chức năng có AI, hệ thống không để AI quyết định toàn bộ mà luôn có lớp rule hoặc scoring nhằm giữ tính ổn định. Cách này đặc biệt quan trọng trong đồ án vì API key có thể hết hạn, response AI có thể sai định dạng hoặc provider thử đồ có thể không ổn định.

## 1.6. Nội dung thực hiện

Nội dung thực hiện của project gồm xây dựng backend REST API, xây dựng frontend React, thiết kế MongoDB schema, tích hợp upload ảnh, tích hợp AI, thiết kế rule engine gợi ý outfit, xây dựng lịch mặc, wishlist, báo cáo, insight, packing list, color harmony, cleanup, try-on và admin dashboard. Các nội dung này không được xem như các trang độc lập hoàn toàn, mà cùng tạo thành một chuỗi sử dụng: nhập dữ liệu tủ đồ, làm giàu dữ liệu, khai thác dữ liệu và hỗ trợ người dùng ra quyết định.

Một điểm đáng chú ý là project đã xử lý nhiều trường hợp thực tế. Ví dụ, trang Outfit lưu nháp kết quả vào `sessionStorage` theo user để khi người dùng chuyển trang rồi quay lại, outfit đang xem không bị mất. Trang Wishlist có tham số URL cho mục tiêu, mode và detail để liên kết từ trang Outfit sang trường hợp cần mua đồ đá bóng. Trang Cleanup không hiển thị tên file upload thô làm tên món chính, mà dùng tên hiển thị thân thiện hơn để tránh lộ tên file và làm giao diện chuyên nghiệp hơn.

## 1.7. Ý nghĩa của đề tài

### 1.7.1. Ý nghĩa thực tiễn

Về thực tiễn, hệ thống giúp người dùng hiểu tủ đồ của mình tốt hơn. Người dùng có thể biết tủ đồ đang thiên về màu nào, thiếu loại món nào, có món nào lâu chưa mặc, outfit nào đã dùng, món nào nên mua tiếp theo và nhóm nào có nguy cơ trùng lặp. Những thông tin này giúp người dùng giảm mua sắm cảm tính, tận dụng đồ cũ và chọn trang phục phù hợp hơn với hoàn cảnh.

Hệ thống cũng tạo ra trải nghiệm gần với một trợ lý cá nhân. Khi người dùng muốn đi làm, đi chơi, đi biển, đá bóng hoặc tham dự sự kiện, hệ thống có thể chọn outfit dựa trên tủ đồ hiện có. Nếu tủ đồ chưa đủ tốt cho ngữ cảnh đó, hệ thống không chỉ trả kết quả kém mà còn đưa ra gợi ý cần mua để cải thiện tủ đồ.

### 1.7.2. Ý nghĩa khoa học và kỹ thuật

Về kỹ thuật, đồ án thể hiện cách xây dựng một hệ thống web có nhiều module nhưng vẫn có trung tâm dữ liệu rõ ràng. Project áp dụng các khái niệm như REST API, JWT, middleware xác thực, phân quyền, Mongoose schema, upload file, integration service, fallback logic, scoring engine và responsive UI. Đặc biệt, project cho thấy AI trong ứng dụng thực tế nên được đặt trong kiến trúc kiểm soát được, không thay thế hoàn toàn logic nghiệp vụ.

Đồ án cũng có ý nghĩa trong việc minh họa quá trình chuyển dữ liệu không cấu trúc thành dữ liệu có cấu trúc. Ảnh trang phục ban đầu là dữ liệu khó truy vấn. Sau khi được phân tích và người dùng duyệt metadata, ảnh trở thành một bản ghi có thể được lọc, chấm điểm, so sánh và khai thác trong nhiều chức năng.

## 1.8. Cấu trúc báo cáo

Báo cáo được tổ chức thành sáu chương chính. Chương 1 trình bày tổng quan đề tài, lý do chọn đề tài, mục tiêu, phạm vi và ý nghĩa. Chương 2 trình bày cơ sở lý thuyết và công nghệ thực sự được sử dụng trong project. Chương 3 phân tích và thiết kế hệ thống, bao gồm tác nhân, yêu cầu, Use Case, kiến trúc, cơ sở dữ liệu, API và giao diện. Chương 4 trình bày quá trình xây dựng hệ thống theo backend, frontend, cơ sở dữ liệu và các chức năng thông minh. Chương 5 trình bày kiểm thử và đánh giá. Chương 6 kết luận và nêu hướng phát triển.

\newpage

# CHƯƠNG 2. CƠ SỞ LÝ THUYẾT VÀ CÔNG NGHỆ

## 2.1. Tổng quan về hệ thống quản lý tủ trang phục

Hệ thống quản lý tủ trang phục là một phần mềm hỗ trợ người dùng lưu trữ, phân loại và khai thác thông tin về quần áo cá nhân. Ở mức cơ bản, hệ thống có thể hoạt động như một catalog ảnh, nơi người dùng biết mình có những món gì. Ở mức nâng cao hơn, hệ thống cần hiểu vai trò của từng món trong tủ đồ, chẳng hạn áo, quần, giày, váy hoặc áo khoác, đồng thời hiểu ngữ cảnh sử dụng như đi làm, đi chơi, thể thao, đi biển hoặc dự tiệc.

Trong project này, khái niệm "tủ trang phục thông minh" được hiểu là tủ đồ có dữ liệu cấu trúc và có khả năng hỗ trợ quyết định. Một món đồ được lưu với nhiều metadata thay vì chỉ có tên và ảnh. Các metadata như màu, mùa, style, dịp mặc, form, độ dài và chất liệu cho phép hệ thống tạo outfit, phân tích trùng lặp và gợi ý mua sắm. Khi kết hợp thêm lịch mặc và hồ sơ cá nhân, hệ thống có thể đưa ra nhận xét sát hơn với thói quen của từng người.

## 2.2. Mô hình quản lý tủ trang phục thông minh

Mô hình quản lý tủ trang phục thông minh trong đồ án gồm bốn lớp. Lớp đầu tiên là lớp thu thập dữ liệu, nơi người dùng upload ảnh và nhập hoặc duyệt metadata. Lớp thứ hai là lớp lưu trữ, nơi MongoDB lưu các collection như User, WardrobeItem, Outfit và WearLog. Lớp thứ ba là lớp phân tích, nơi backend tính toán thống kê, chấm điểm outfit, nhận diện khoảng trống, dọn tủ và tạo insight. Lớp thứ tư là lớp tương tác, nơi frontend trình bày kết quả qua các trang như Tủ đồ, Outfit, Cần mua, Báo cáo, Insight, Lịch mặc, Dọn tủ và Thử đồ.

Mô hình này có ưu điểm là dữ liệu được tái sử dụng nhiều lần. Một WardrobeItem sau khi được lưu có thể xuất hiện trong trang Tủ đồ, được dùng để tạo outfit, được đánh dấu trong WearLog, được thêm vào Lookbook, được phân tích trong Cleanup hoặc được dùng làm garment trong Try-on. Nhờ vậy, mỗi lần người dùng làm giàu dữ liệu tủ đồ, giá trị của toàn bộ hệ thống tăng lên.

## 2.3. Cơ sở dữ liệu NoSQL và MongoDB

MongoDB là hệ cơ sở dữ liệu NoSQL dạng document. Dữ liệu được lưu dưới dạng document BSON, có cấu trúc gần với JSON, phù hợp với ứng dụng web sử dụng Node.js. Với bài toán quản lý tủ đồ, MongoDB có lợi thế vì metadata trang phục có thể thay đổi và mở rộng theo thời gian. Một số chức năng như outfit snapshot, weather snapshot, fengShui context hoặc try-on note có thể được lưu dưới dạng object linh hoạt mà không cần thiết kế bảng quan hệ phức tạp ngay từ đầu.

Project sử dụng Mongoose như lớp ODM để định nghĩa schema, ràng buộc kiểu dữ liệu, giá trị mặc định, enum, index và hook cập nhật thời gian. Ví dụ, model User có email unique, role enum user/admin, status enum active/locked. Model WishlistItem có index theo userId, status và priority để hỗ trợ truy vấn danh sách cần mua. Model LookbookCollection có unique index theo userId và slug để tránh trùng album trong cùng tài khoản.

## 2.4. Kiến trúc ứng dụng web

Project sử dụng kiến trúc frontend/backend tách biệt. Frontend là SPA được xây dựng bằng React và Vite, chịu trách nhiệm điều hướng, hiển thị giao diện, quản lý state trong trình duyệt và gọi API. Backend là Express server, chịu trách nhiệm xác thực, phân quyền, xử lý nghiệp vụ, truy vấn MongoDB, gọi service AI hoặc weather và trả dữ liệu JSON.

Kiến trúc này phù hợp với đồ án vì rõ ràng về trách nhiệm. Frontend không truy cập trực tiếp MongoDB và không tự quyết định các nghiệp vụ quan trọng như userId, phân quyền, xóa hàng loạt hay lưu outfit. Backend là nơi kiểm tra token, lấy user từ JWT, ràng buộc dữ liệu theo userId và thực hiện các truy vấn an toàn hơn. Với các tính năng có dữ liệu nhạy cảm, việc xử lý ở backend giúp giảm nguy cơ người dùng sửa request để truy cập dữ liệu của tài khoản khác.

## 2.5. RESTful API

RESTful API là phong cách thiết kế API dựa trên tài nguyên và phương thức HTTP. Trong project, các nhóm tài nguyên được tổ chức theo prefix như `/api/auth`, `/api/wardrobe`, `/api/recommendation`, `/api/wishlist`, `/api/lookbook`, `/api/cleanup`, `/api/try-on` và `/api/admin`. Frontend gọi API bằng Axios, gửi JWT trong header Authorization để backend xác định user.

Việc tổ chức API theo nhóm chức năng giúp code dễ bảo trì. Mỗi file route trong `backend/src/routes` ánh xạ endpoint đến controller tương ứng. Controller xử lý validate input, truy vấn model, gọi service nếu cần và trả response. Cách chia này giúp backend tránh dồn toàn bộ logic vào `server.js`; `server.js` chủ yếu làm nhiệm vụ cấu hình Express, mount route, phục vụ static upload và khởi động server.

## 2.6. Công nghệ Backend

Bảng 2.1 trình bày các công nghệ backend được sử dụng thật trong project.

| Công nghệ/thư viện | Phiên bản trong package | Vai trò |
| --- | --- | --- |
| Node.js | Theo môi trường chạy local | Runtime JavaScript cho backend |
| Express.js | `^5.2.1` | Xây dựng REST API và middleware |
| Mongoose | `^9.8.0` | Định nghĩa schema và truy vấn MongoDB |
| JSON Web Token | `^9.0.3` | Tạo và xác thực JWT |
| bcrypt | `^6.0.0` | Hash mật khẩu |
| multer | `^2.2.0` | Nhận file upload multipart |
| dotenv | `^17.4.2` | Đọc biến môi trường từ `.env` |
| cors | `^2.8.6` | Cho phép frontend gọi backend |
| groq-sdk | `^1.4.0` | Gọi Groq trong các chức năng AI |
| google-auth-library | `^11.0.2` | Xác minh Google login credential |
| nodemailer | `^9.0.3` | Gửi OTP quên mật khẩu qua SMTP |
| sharp | `^0.35.3` | Hỗ trợ xử lý ảnh trong backend/service |
| @gradio/client | `^2.3.1` | Tích hợp provider thử đồ ảo tương thích Gradio |
| express-rate-limit | `^8.6.1` | Giới hạn tốc độ request nhạy cảm như login/reset |

Backend trong project có script `npm run dev` và `npm start` đều chạy `node server.js`. Script test hiện tại chỉ in thông báo `No automated tests configured`, vì vậy kiểm thử tự động chưa phải là một phần hoàn chỉnh của project.

## 2.7. Công nghệ Frontend

Bảng 2.2 trình bày các công nghệ frontend được sử dụng thật trong project.

| Công nghệ/thư viện | Phiên bản trong package | Vai trò |
| --- | --- | --- |
| React | `^19.2.7` | Xây dựng giao diện component-based |
| React DOM | `^19.2.7` | Render React vào DOM |
| React Router DOM | `^7.18.1` | Định tuyến các trang frontend |
| Axios | `^1.18.1` | Gọi REST API backend |
| lucide-react | `^1.25.0` | Icon giao diện |
| Vite | `^8.1.1` | Dev server và build frontend |
| Tailwind CSS | `^3.4.19` | Utility CSS cho giao diện |
| oxlint | `^1.71.0` | Lint frontend |
| PostCSS/Autoprefixer | `^8.5.21`/`^10.5.4` | Hỗ trợ xử lý CSS |

Frontend được tổ chức theo các trang trong `frontend/src/pages`, context trong `frontend/src/context`, component dùng chung trong `frontend/src/components`, i18n trong `frontend/src/i18n` và helper metadata trong `frontend/src/utils`. Các trang riêng tư tự kiểm tra trạng thái đăng nhập bằng `useAuth()` và điều hướng bằng `Navigate` khi cần.

## 2.8. Hệ quản trị cơ sở dữ liệu

Hệ thống sử dụng MongoDB. Trong backend, connection được cấu hình qua `backend/src/config/db.js` và được gọi ở `backend/server.js`. MongoDB phù hợp với project vì mỗi collection có thể lưu document chứa nhiều trường metadata, mảng reference và object snapshot. Ví dụ, OutfitPlan lưu `weather`, `outfitSnapshot` và `fengShui` dưới dạng Mixed để giữ lại trạng thái gợi ý tại thời điểm lập kế hoạch.

Việc dùng MongoDB cũng giúp quá trình phát triển nhanh hơn trong phạm vi đồ án. Khi cần bổ sung trường mới như `last_worn_date`, `metadata_source`, `status`, `priority` hoặc `provider`, schema có thể được cập nhật trực tiếp trong model tương ứng. Tuy vậy, điều này cũng đòi hỏi backend phải validate cẩn thận để tránh dữ liệu quá tự do làm giảm chất lượng phân tích.

## 2.9. Công nghệ hỗ trợ khác

Hệ thống sử dụng JWT để xác thực stateless. Sau khi đăng nhập, backend ký token chứa thông tin user, frontend lưu token và gửi lại trong header Authorization. Middleware `requireAuth` đọc token, xác minh và gắn user vào request. Middleware `requireAdmin` kiểm tra role admin trước khi cho phép truy cập nhóm API quản trị.

AI trong project được tích hợp qua Groq. Groq hỗ trợ phân tích ảnh upload, giải thích outfit và cá nhân hóa một số gợi ý. Tuy nhiên, hệ thống không phụ thuộc tuyệt đối vào AI. Với outfit recommendation, backend vẫn tạo candidate và chấm điểm trước; AI chỉ hỗ trợ chọn trong danh sách hợp lệ và viết giải thích tự nhiên. Với wishlist và cleanup, hệ thống có rule fallback để vẫn đưa ra gợi ý khi AI không khả dụng.

Weather client được dùng để lấy thời tiết hiện tại hoặc dự báo liên quan đến outfit và kế hoạch outfit. Thời tiết không chỉ hiển thị trên giao diện mà còn được dùng trong scoring, ví dụ ưu tiên đồ thoáng khi nóng, tránh đồ quá ấm khi nhiệt độ cao hoặc gợi ý áo khoác khi thời tiết mát/lạnh.

SMTP qua nodemailer được dùng cho chức năng quên mật khẩu. Backend tạo OTP 6 chữ số, hash bằng SHA-256 trước khi lưu vào database và gửi mã qua email nếu SMTP đã cấu hình. Điều này giúp tài khoản dùng email thật có thể tự khôi phục mật khẩu, trong khi tài khoản demo dùng email giả sẽ không nhận được mã.

## 2.10. Công nghệ không sử dụng trong project hiện tại

Báo cáo này không đưa các công nghệ không có trong mã nguồn hiện tại vào phần hiện thực. Project không có package Flutter, Angular, Firebase, Docker hay Cloudinary trong `backend/package.json` và `frontend/package.json`. Ảnh upload được lưu local trong `backend/uploads`, không phải lưu Cloudinary. Google Calendar trong project hiện được mô tả như URL tạo sự kiện để người dùng tự thêm vào lịch, không phải OAuth Calendar API hai chiều. Việc phân biệt rõ công nghệ có dùng và không dùng là cần thiết để báo cáo phản ánh đúng project.

\newpage

# CHƯƠNG 3. PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG

## 3.1. Khảo sát hệ thống

Qua khảo sát nhu cầu thực tế, một người dùng khi quản lý tủ đồ thường gặp ba nhóm vấn đề. Nhóm thứ nhất là thiếu thông tin: họ không nhớ chính xác mình có bao nhiêu áo, quần, giày, áo khoác, màu nào nhiều nhất hoặc món nào lâu chưa mặc. Nhóm thứ hai là khó ra quyết định: mỗi dịp mặc có yêu cầu riêng, nhưng người dùng thường chọn theo thói quen thay vì dựa trên dữ liệu. Nhóm thứ ba là mua sắm thiếu định hướng: người dùng mua món mới vì thích nhất thời, nhưng món đó có thể trùng màu, trùng style hoặc không phối được với phần còn lại của tủ đồ.

Các ứng dụng quản lý tủ đồ thông thường nếu chỉ dừng ở album ảnh sẽ chưa giải quyết triệt để vấn đề. Người dùng cần một hệ thống vừa dễ nhập dữ liệu, vừa có khả năng phân tích. Do đó project chọn hướng metadata hóa từng món đồ, sau đó khai thác metadata trong nhiều chức năng. Upload ảnh chỉ là điểm bắt đầu; giá trị chính đến từ việc mỗi món đồ được gắn thông tin đủ tốt để hệ thống hiểu vai trò của nó.

## 3.2. Phân tích bài toán

Bài toán có thể được mô tả như sau: với một tập trang phục cá nhân có ảnh và metadata, hệ thống cần hỗ trợ người dùng quản lý, truy vấn, phân tích và nhận gợi ý trong các ngữ cảnh mặc đồ khác nhau. Input của hệ thống gồm thông tin người dùng, ảnh trang phục, metadata trang phục, hồ sơ phong cách, hồ sơ vóc dáng, dịp mặc, vị trí/thời tiết, lịch sử mặc và một số lựa chọn thao tác. Output của hệ thống gồm danh sách tủ đồ, outfit gợi ý, giải thích gợi ý, lịch sử outfit, thống kê, insight, danh sách cần mua, nhóm dọn tủ, kết quả phối màu, danh sách hành lý và phiên thử đồ ảo.

Thách thức của bài toán nằm ở tính không tuyệt đối của thời trang. Hai món cùng màu chưa chắc trùng lặp, hai món khác màu chưa chắc dễ phối, một outfit phù hợp đi chơi có thể không phù hợp đá bóng, một món ít mặc chưa chắc nên bỏ nếu nó phục vụ dịp hiếm. Vì vậy hệ thống cần kết hợp nhiều tiêu chí thay vì quyết định dựa trên một trường đơn. Điều này được thể hiện rõ trong chức năng dọn tủ: backend xem xét category, color_family, style, season, occasion, length, fit, warmth_level, lịch mặc và hồ sơ phong cách để đưa ra nhóm so sánh.

## 3.3. Xác định các tác nhân

Bảng 3.1 liệt kê các tác nhân chính trong hệ thống.

| Tác nhân | Vai trò |
| --- | --- |
| Người dùng | Quản lý tài khoản, upload trang phục, xem tủ đồ, tạo outfit, ghi lịch mặc, quản lý wishlist, lookbook, dọn tủ và thử đồ |
| Quản trị viên | Quản lý user, trạng thái tài khoản, role, mật khẩu user, taxonomy và audit log |
| Google Identity | Cung cấp credential để backend xác minh đăng nhập Google |
| Groq API | Hỗ trợ phân tích ảnh, giải thích outfit, gợi ý cần mua và phân tích dọn tủ khi khả dụng |
| Weather API | Cung cấp dữ liệu thời tiết phục vụ outfit, kế hoạch outfit và giao diện |
| SMTP Mail | Gửi OTP trong luồng quên mật khẩu |
| Try-on Provider | Sinh ảnh thử đồ ảo từ ảnh người và ảnh trang phục |

## 3.4. Phân tích yêu cầu

### 3.4.1. Yêu cầu chức năng

Bảng 3.2 trình bày các yêu cầu chức năng đã được hiện thực trong project.

| Mã | Yêu cầu | Mô tả |
| --- | --- | --- |
| FR-01 | Đăng ký local | Người dùng tạo tài khoản bằng tên, email và mật khẩu |
| FR-02 | Đăng nhập local | Người dùng đăng nhập bằng email và mật khẩu đã đăng ký |
| FR-03 | Đăng nhập Google | Người dùng đăng nhập bằng Google credential; backend xác minh qua google-auth-library |
| FR-04 | Quên mật khẩu | Người dùng nhận OTP qua email và đặt lại mật khẩu nếu email nhận được thư |
| FR-05 | Onboarding | Người dùng hoàn tất thông tin ban đầu sau khi đăng ký |
| FR-06 | Hồ sơ cá nhân | Người dùng cập nhật tên, giới tính, ngày sinh, năm sinh, thành phố |
| FR-07 | Hồ sơ phong cách | Người dùng lưu style thích/tránh, màu thích/tránh, fit, mức nổi bật, dịp thường mặc và ghi chú |
| FR-08 | Hồ sơ vóc dáng | Người dùng lưu chiều cao, cân nặng, dáng người, fit ưa thích và ghi chú thoải mái |
| FR-09 | Upload ảnh trang phục | Người dùng upload tối đa 3 ảnh khi lưu và một ảnh khi phân tích nháp |
| FR-10 | AI phân tích ảnh | Backend dùng AI để đề xuất metadata nháp cho ảnh upload |
| FR-11 | Quản lý tủ đồ | Người dùng xem, lọc, sửa, yêu thích và xóa món trong tủ |
| FR-12 | Dashboard | Người dùng xem tổng quan nhanh về tủ đồ, thời tiết và gợi ý thao tác |
| FR-13 | Gợi ý outfit | Hệ thống tạo outfit theo dịp, custom occasion, thời tiết và dữ liệu tủ đồ |
| FR-14 | Đổi món trong outfit | Người dùng đổi một vai trò trong outfit nếu món chưa phù hợp |
| FR-15 | Lưu outfit | Người dùng lưu outfit vào lịch sử |
| FR-16 | Lịch sử outfit | Người dùng xem, yêu thích, đánh dấu đã mặc và xóa outfit đã lưu |
| FR-17 | Kế hoạch outfit | Người dùng lập kế hoạch outfit theo thời gian tương lai và địa điểm |
| FR-18 | Lịch mặc | Người dùng ghi nhận outfit hoặc item đã mặc, kèm dịp, rating và ghi chú |
| FR-19 | Wishlist | Hệ thống gợi ý món nên mua theo mục tiêu và cho phép lưu checklist |
| FR-20 | Lookbook | Người dùng tạo bộ sưu tập outfit đã lưu |
| FR-21 | Báo cáo tủ đồ | Hệ thống thống kê màu, category, mùa, dịp, khoảng trống và đề xuất |
| FR-22 | Insight cá nhân | Hệ thống tổng hợp insight từ tủ đồ, lịch mặc, wishlist và outfit |
| FR-23 | Chấm phối màu | Hệ thống chấm điểm độ hài hòa màu giữa hai item |
| FR-24 | Packing list | Hệ thống tạo danh sách hành lý dựa trên chuyến đi, thời tiết và tủ đồ |
| FR-25 | Dọn tủ thông minh | Hệ thống nhận diện nhóm trùng vai trò, ít mặc, lệch phong cách và đề xuất xem lại |
| FR-26 | Thử đồ ảo | Người dùng chọn ảnh người và 1-2 item để sinh ảnh thử đồ |
| FR-27 | Quản trị user | Admin xem user, khóa/mở, đổi role và đổi mật khẩu |
| FR-28 | Quản trị taxonomy | Admin tạo/sửa taxonomy metadata và xem audit log |
| FR-29 | Đa ngôn ngữ cơ bản | Frontend có i18n context và translations cho nhãn giao diện |
| FR-30 | Lưu nháp outfit | Trang Outfit lưu draft bằng sessionStorage để không mất kết quả khi chuyển trang |
| FR-31 | Cá nhân hóa từ phản hồi | Người dùng thích/không thích/rating outfit; hệ thống điều chỉnh có giới hạn score gợi ý sau |
| FR-32 | Tình trạng dịch vụ | Admin kiểm tra Backend, MongoDB và tích hợp ngoài theo cách không lộ secret |

### 3.4.2. Yêu cầu phi chức năng

Bảng 3.3 trình bày các yêu cầu phi chức năng quan trọng.

| Mã | Yêu cầu | Cách đáp ứng trong project |
| --- | --- | --- |
| NFR-01 | Bảo mật xác thực | Dùng bcrypt hash mật khẩu, JWT, middleware requireAuth |
| NFR-02 | Phân quyền | API admin đi qua requireAdmin |
| NFR-03 | Tách dữ liệu người dùng | Backend truy vấn theo userId lấy từ token, không tin userId client gửi |
| NFR-04 | Khả dụng khi AI lỗi | Có rule fallback/scoring cho recommendation, wishlist và cleanup |
| NFR-05 | Dễ sử dụng | Giao diện nhiều trang, có navbar, nút thao tác rõ ràng, thẻ thông tin và trạng thái |
| NFR-06 | Khả năng mở rộng | Backend chia route/controller/service/model; frontend chia page/context/component |
| NFR-07 | Hiệu năng ở quy mô đồ án | Query theo userId, index ở một số collection, giới hạn số ảnh upload |
| NFR-08 | Bảo vệ thao tác nhạy cảm | Rate limit cho đăng nhập, đăng ký và reset password |
| NFR-09 | Minh bạch gợi ý | Outfit, wishlist và cleanup có explanation/reason thay vì chỉ trả kết quả |
| NFR-10 | Tính nhất quán dữ liệu | Dùng Mongoose schema, enum, default và timestamps ở các model phù hợp |
| NFR-11 | Quan sát an toàn | Trạng thái dịch vụ chỉ trả trạng thái/model/tổng số key phản hồi, không trả API key hay secret |

## 3.5. Biểu đồ Use Case

Các biểu đồ Use Case được đặt trong file `docs/final_report/so-do-plantuml.md`. Báo cáo chính sử dụng các mã hình sau để tham chiếu: Hình 3.1 là Use Case tổng quát, Hình 3.2 là Use Case quản lý tài khoản và hồ sơ, Hình 3.3 là Use Case quản lý tủ đồ, Hình 3.4 là Use Case gợi ý outfit và lịch mặc. Khi hoàn thiện bản DOCX, các sơ đồ này nên được render thành ảnh và chèn ngay sau phần mô tả tương ứng.

Use Case tổng quát cho thấy hệ thống có hai nhóm tác nhân người dùng nội bộ: người dùng thường và quản trị viên. Người dùng thường thao tác với hầu hết chức năng cá nhân, còn quản trị viên chỉ truy cập dashboard quản trị. Các tác nhân bên ngoài như Google Identity, Groq, Weather API, SMTP và Try-on Provider không thao tác với giao diện mà được backend gọi khi cần.

## 3.6. Đặc tả Use Case

### 3.6.1. Use Case đăng nhập local

| Thành phần | Nội dung |
| --- | --- |
| Tên Use Case | Đăng nhập local |
| Tác nhân chính | Người dùng |
| Tiền điều kiện | Người dùng đã có tài khoản local và tài khoản không bị khóa |
| Luồng chính | Người dùng nhập email/mật khẩu; frontend gửi `/api/auth/login`; backend validate input, tìm user theo email, kiểm tra status, so sánh mật khẩu bằng bcrypt, cập nhật lastLoginAt và trả JWT |
| Luồng thay thế | Nếu email không tồn tại, mật khẩu sai hoặc tài khoản bị khóa, backend trả lỗi phù hợp |
| Hậu điều kiện | Frontend lưu token/user và điều hướng vào hệ thống |
| API liên quan | `POST /api/auth/login` |
| File liên quan | `frontend/src/pages/Login.jsx`, `frontend/src/context/AuthContext.jsx`, `backend/src/controllers/auth.controller.js` |

### 3.6.2. Use Case upload trang phục

| Thành phần | Nội dung |
| --- | --- |
| Tên Use Case | Upload và lưu trang phục |
| Tác nhân chính | Người dùng |
| Tiền điều kiện | Người dùng đã đăng nhập |
| Luồng chính | Người dùng chọn ảnh, frontend gọi `/api/upload/analyze` để lấy metadata nháp, người dùng chỉnh lại nếu cần, sau đó gọi `/api/upload` để lưu vào collection WardrobeItem |
| Luồng thay thế | Nếu AI không khả dụng, hệ thống vẫn cho phép nhập metadata thủ công; nếu file không hợp lệ hoặc quá số lượng, frontend/backend trả lỗi |
| Hậu điều kiện | Món đồ xuất hiện trong tủ đồ và có thể dùng ở các chức năng khác |
| API liên quan | `POST /api/upload/analyze`, `POST /api/upload` |
| File liên quan | `frontend/src/components/UploadBox.jsx`, `backend/src/controllers/upload.controller.js`, `backend/src/models/WardrobeItem.js` |

### 3.6.3. Use Case gợi ý outfit

| Thành phần | Nội dung |
| --- | --- |
| Tên Use Case | Tạo gợi ý outfit |
| Tác nhân chính | Người dùng |
| Tiền điều kiện | Người dùng đã đăng nhập và tủ đồ có đủ món để phối |
| Luồng chính | Người dùng chọn dịp hoặc nhập ngữ cảnh; frontend gửi request đến `/api/recommendation/generate`; backend lấy tủ đồ, thời tiết, hồ sơ liên quan, tạo candidate, chấm điểm và trả outfit kèm giải thích |
| Luồng thay thế | Nếu Groq lỗi hoặc trả response không đúng định dạng, backend dùng scoring/rule fallback |
| Hậu điều kiện | Frontend hiển thị outfit, điểm số, giải thích và lưu draft vào sessionStorage |
| API liên quan | `POST /api/recommendation/generate` |
| File liên quan | `frontend/src/pages/Recommendation.jsx`, `backend/src/controllers/recommendation.controller.js` |

### 3.6.4. Use Case dọn tủ thông minh

| Thành phần | Nội dung |
| --- | --- |
| Tên Use Case | Dọn tủ thông minh |
| Tác nhân chính | Người dùng |
| Tiền điều kiện | Người dùng đã có dữ liệu tủ đồ |
| Luồng chính | Người dùng mở trang Dọn tủ; frontend gọi `/api/cleanup`; backend phân tích toàn bộ tủ đồ, lịch mặc và hồ sơ phong cách; hệ thống hiển thị nhóm item nên xem lại, lý do, item so sánh và cho phép tick chọn |
| Luồng thay thế | Người dùng có thể gọi `/api/cleanup/ai-scan` để nhận diễn giải AI nếu API khả dụng; nếu không, rule engine vẫn cung cấp phân tích |
| Hậu điều kiện | Người dùng hiểu nhóm đồ nào bị trùng, ít mặc hoặc lệch style và có thể xóa hàng loạt nếu muốn |
| API liên quan | `GET /api/cleanup`, `POST /api/cleanup/ai-scan`, `DELETE /api/cleanup/items/bulk` |
| File liên quan | `frontend/src/pages/WardrobeCleanup.jsx`, `backend/src/controllers/cleanup.controller.js` |

## 3.7. Biểu đồ Activity

Các biểu đồ Activity được tách sang file `docs/final_report/so-do-plantuml.md`, gồm Activity upload và lưu trang phục, Activity lập kế hoạch outfit. Activity upload thể hiện rõ thiết kế hai bước: AI chỉ tạo metadata nháp, còn người dùng là người duyệt cuối cùng trước khi lưu. Thiết kế này giúp giảm rủi ro khi AI nhận diện sai, đồng thời giữ trải nghiệm upload nhanh hơn so với nhập toàn bộ thông tin thủ công.

Activity lập kế hoạch outfit thể hiện cách hệ thống xử lý thời gian tương lai. Khi người dùng tạo kế hoạch, backend lấy dự báo thời tiết phù hợp và lưu outfitSnapshot. Khi mở lại danh sách kế hoạch, backend có thể refresh nếu dữ liệu dự báo đã đến thời điểm cần cập nhật. Đây là điểm khác biệt giữa gợi ý outfit tức thời và kế hoạch outfit tương lai.

## 3.8. Biểu đồ Sequence

Các biểu đồ Sequence trong file sơ đồ mô tả luồng đăng ký local, đăng nhập Google, gợi ý outfit, đổi món trong outfit, gợi ý cần mua, dọn tủ thông minh, thử đồ ảo, báo cáo/insight và quản trị. Các sequence này phản ánh đúng cách project chia trách nhiệm giữa frontend page, route/controller, service bên ngoài và MongoDB model.

Sequence gợi ý outfit là sequence quan trọng nhất vì nó thể hiện triết lý thiết kế của project: backend không gửi toàn bộ dữ liệu thô cho AI để AI tự quyết định, mà trước hết tạo candidate và chấm điểm bằng rule engine. AI nếu khả dụng sẽ hỗ trợ chọn trong candidate hợp lệ và viết explanation. Nếu AI lỗi, scoring fallback vẫn trả kết quả. Cách thiết kế này làm cho hệ thống có tính ổn định cao hơn trong môi trường demo.

## 3.9. Thiết kế kiến trúc hệ thống

Hệ thống gồm ba lớp chính: frontend, backend và database. Frontend chạy trong trình duyệt, được phát triển bằng React/Vite và gọi API bằng Axios. Backend chạy bằng Node.js/Express, mount route tại `backend/server.js`, xử lý xác thực, upload, recommendation, wishlist, cleanup, try-on và admin. Database là MongoDB, truy cập thông qua Mongoose model.

Luồng giao tiếp cơ bản như sau:

```text
React/Vite Frontend
        |
        | Axios + JWT
        v
Express REST API
        |
        | Controller / Service
        v
MongoDB + Local uploads + External APIs
```

Khi người dùng chưa đăng nhập, frontend hiển thị landing/login. Khi đã đăng nhập, `AuthContext` lưu token và user, còn các trang riêng tư tự kiểm tra trạng thái bằng `useAuth()`. `WeatherContext` lưu thông tin thời tiết và theme. `I18nProvider` cung cấp lớp nhãn tiếng Việt/Anh cho giao diện.

Ở backend, `server.js` mount các route theo nhóm. `/api/auth` xử lý auth, `/api` mount upload routes, `/api/recommendation` xử lý outfit, `/api/wardrobe` xử lý tủ đồ, `/api/profile` xử lý style/body profile, `/api/wishlist` xử lý cần mua, `/api/cleanup` xử lý dọn tủ, `/api/try-on` xử lý thử đồ và `/api/admin` xử lý quản trị. Hầu hết route nghiệp vụ đi qua `requireAuth`; route admin đi thêm `requireAdmin`.

## 3.10. Thiết kế cơ sở dữ liệu

### 3.10.1. Mô hình dữ liệu tổng quát

Mô hình dữ liệu tổng quát được mô tả bằng Hình 3.6 trong file sơ đồ. User là trung tâm của hệ thống. Mỗi User có thể có nhiều WardrobeItem, Outfit, WearLog, RecommendationFeedback, WishlistItem, LookbookCollection, OutfitPlan và TryOnSession. StyleProfile và BodyProfile có quan hệ một-một theo userId. Taxonomy và AuditLog phục vụ quản trị.

Cách thiết kế này giúp cô lập dữ liệu theo tài khoản. Mỗi query nghiệp vụ đều dựa trên userId từ token, tránh việc client tự gửi userId tùy ý. Các dữ liệu như Outfit, WearLog hoặc WishlistItem không có ý nghĩa toàn cục; chúng thuộc về một người dùng cụ thể.

### 3.10.2. Thiết kế các collection

Bảng 3.9 tóm tắt các collection chính.

| Collection | Model | Vai trò |
| --- | --- | --- |
| users | `User` | Lưu tài khoản, auth provider, role, status, thông tin cơ bản và token reset |
| wardrobeitems | `WardrobeItem` | Lưu ảnh và metadata từng món đồ |
| styleprofiles | `StyleProfile` | Lưu sở thích phong cách, màu, fit, dịp mặc và ghi chú |
| bodyprofiles | `BodyProfile` | Lưu chiều cao, cân nặng, dáng người, fit ưa thích và ghi chú |
| outfits | `Outfit` | Lưu outfit đã tạo/lưu, điểm số, explanation, trạng thái yêu thích và ngày mặc |
| wearlogs | `WearLog` | Lưu lịch sử mặc outfit hoặc item |
| recommendationfeedbacks | `RecommendationFeedback` | Lưu like, dislike, rating và event thay món của outfit để tổng hợp gu cá nhân |
| wishlistitems | `WishlistItem` | Lưu món cần mua, lý do, nguồn gợi ý, priority và status |
| lookbookcollections | `LookbookCollection` | Lưu album outfit với slug và danh sách outfitIds |
| outfitplans | `OutfitPlan` | Lưu kế hoạch outfit theo thời gian, địa điểm, weather và outfitSnapshot |
| tryonsessions | `TryOnSession` | Lưu phiên thử đồ ảo, ảnh người, ảnh kết quả, provider và status |
| taxonomies | `Taxonomy` | Lưu danh mục metadata cho admin quản lý |
| auditlogs | `AuditLog` | Lưu thao tác quản trị |

### 3.10.3. Mối quan hệ giữa các collection

Quan hệ giữa các collection trong project không hoàn toàn giống cơ sở dữ liệu quan hệ vì MongoDB lưu document linh hoạt. Tuy nhiên, vẫn có những mối liên kết rõ ràng. Outfit lưu `items` là mảng ObjectId tham chiếu WardrobeItem. WearLog lưu `itemIds` tham chiếu WardrobeItem và có thể lưu `outfitId` dạng string. LookbookCollection lưu `outfitIds` tham chiếu Outfit. TryOnSession lưu `itemIds` tham chiếu WardrobeItem. Các collection khác như WishlistItem hoặc OutfitPlan gắn với user bằng `userId` và phục vụ một nghiệp vụ riêng.

Một số trường được lưu dạng snapshot thay vì reference. OutfitPlan lưu `weather`, `outfitSnapshot` và `fengShui` để giữ trạng thái tại thời điểm lập kế hoạch. Cách này giúp kế hoạch không phụ thuộc hoàn toàn vào việc item gốc sau này có thay đổi metadata hay không.

## 3.11. Thiết kế API

Bảng 3.8 trình bày các API backend chính đã được mount trong project.

| Nhóm | Endpoint |
| --- | --- |
| Health | `GET /health` |
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/google`, `GET /api/auth/me`, `POST /api/auth/onboarding`, `PUT /api/auth/profile`, `PUT /api/auth/change-password`, `POST /api/auth/forgot-password`, `POST /api/auth/reset-password` |
| Profile | `GET /api/profile`, `PUT /api/profile/style`, `PUT /api/profile/body` |
| Upload | `POST /api/upload/analyze`, `POST /api/upload` |
| Wardrobe | `GET /api/wardrobe`, `GET /api/wardrobe/analytics`, `GET /api/wardrobe/report`, `PUT /api/wardrobe/:id/favorite`, `PUT /api/wardrobe/:id`, `DELETE /api/wardrobe/:id` |
| Recommendation | `POST /api/recommendation/generate`, `POST /api/recommendation/replace`, `POST /api/recommendation/feedback`, `POST /api/recommendation/save`, `GET /api/recommendation/history`, `PUT /api/recommendation/history/:id/favorite`, `PUT /api/recommendation/history/:id/worn`, `DELETE /api/recommendation/history/:id` |
| Outfit plans | `GET /api/recommendation/plans`, `POST /api/recommendation/plans`, `POST /api/recommendation/plans/:id/refresh`, `DELETE /api/recommendation/plans/:id` |
| Wear logs | `GET /api/wear-logs`, `GET /api/wear-logs/stats`, `POST /api/wear-logs`, `DELETE /api/wear-logs/:id` |
| Wishlist | `GET /api/wishlist`, `GET /api/wishlist/suggestions`, `POST /api/wishlist`, `POST /api/wishlist/suggestions/import`, `PUT /api/wishlist/:id`, `DELETE /api/wishlist/:id` |
| Lookbook | `GET /api/lookbook`, `POST /api/lookbook`, `PUT /api/lookbook/:id`, `POST /api/lookbook/:id/outfits`, `DELETE /api/lookbook/:id/outfits/:outfitId`, `DELETE /api/lookbook/:id` |
| Insight | `GET /api/insights` |
| Weather | `GET /api/weather/current` |
| Color | `POST /api/color/harmony` |
| Cleanup | `GET /api/cleanup`, `POST /api/cleanup/ai-scan`, `DELETE /api/cleanup/items/bulk` |
| Try-on | `GET /api/try-on`, `POST /api/try-on` |
| Packing | `POST /api/packing/generate` |
| Admin | `GET /api/admin/dashboard`, `GET /api/admin/service-status`, `GET /api/admin/users`, `PUT /api/admin/users/:id/status`, `PUT /api/admin/users/:id/role`, `PUT /api/admin/users/:id/password`, `GET /api/admin/audit-logs`, `GET /api/admin/taxonomies`, `POST /api/admin/taxonomies`, `PUT /api/admin/taxonomies/:id` |

Thiết kế API tuân theo nguyên tắc nhóm tài nguyên theo nghiệp vụ. Các endpoint đọc dữ liệu thường dùng GET, tạo dùng POST, cập nhật dùng PUT và xóa dùng DELETE. Một số endpoint hành động như `/favorite`, `/worn`, `/refresh` hoặc `/suggestions/import` được thiết kế như action endpoint vì chúng không chỉ cập nhật một field đơn giản mà thực hiện logic nghiệp vụ cụ thể.

## 3.12. Thiết kế giao diện

Giao diện frontend được tổ chức theo các trang tương ứng với nghiệp vụ. `frontend/src/App.jsx` định nghĩa routing cho các đường dẫn như `/dashboard`, `/wardrobe`, `/add-item`, `/recommendation`, `/outfit-plans`, `/packing-list`, `/wear-history`, `/wishlist`, `/lookbook`, `/wardrobe-report`, `/insights`, `/outfit-history`, `/try-on`, `/color-harmony`, `/cleanup` và `/admin`. Navbar hiển thị các mục điều hướng chính và trạng thái người dùng.

Phong cách giao diện hướng đến ứng dụng cá nhân trực quan, sử dụng card, badge, icon và màu nhấn để người dùng dễ phân biệt nhóm chức năng. Những trang nhiều dữ liệu như Wishlist, Cleanup, WardrobeReport và Insight dùng layout chia vùng để vừa hiển thị tổng quan vừa hiển thị danh sách chi tiết. Trang Outfit tập trung vào thao tác chọn dịp, tạo gợi ý, xem item đề xuất, đọc lý do và lưu/đổi món. Trang Try-on tập trung vào ba vùng: ảnh người, chọn đồ thử và kết quả.

Một điểm đáng chú ý trong thiết kế giao diện là hệ thống cố gắng không làm mất trạng thái thao tác của người dùng. Trang Recommendation lưu draft vào `sessionStorage` theo user, bao gồm outfit, source, weather, fengShui, occasion, customOccasion, message và error. Nhờ đó, nếu người dùng tạo gợi ý outfit rồi lỡ chuyển sang trang khác, khi quay lại trang Outfit, kết quả vừa tạo vẫn được khôi phục trong phiên trình duyệt.

\newpage

# CHƯƠNG 4. XÂY DỰNG HỆ THỐNG

## 4.1. Môi trường phát triển

Project được tổ chức thành hai thư mục chính là `backend` và `frontend`. Backend chạy bằng Node.js, đọc cấu hình từ file `.env`, kết nối MongoDB và phục vụ REST API trên cổng 5000 theo giá trị mặc định `process.env.PORT || 5000`. Frontend chạy bằng Vite, thường được truy cập ở `localhost:5173` trong môi trường phát triển.

Bảng 4.1 trình bày cấu trúc thư mục chính.

| Đường dẫn | Vai trò |
| --- | --- |
| `backend/server.js` | Điểm khởi động Express server, mount route và static uploads |
| `backend/src/config/db.js` | Kết nối MongoDB |
| `backend/src/routes` | Định nghĩa endpoint theo từng nhóm chức năng |
| `backend/src/controllers` | Xử lý nghiệp vụ API |
| `backend/src/models` | Định nghĩa Mongoose schema |
| `backend/src/services` | Tích hợp Groq, weather, mail, color, feng shui và try-on provider |
| `backend/src/middlewares` | Middleware xác thực và phân quyền |
| `backend/uploads` | Lưu ảnh upload local |
| `frontend/src/pages` | Các trang giao diện chính |
| `frontend/src/components` | Component dùng chung |
| `frontend/src/context` | AuthContext và WeatherContext |
| `frontend/src/i18n` | Ngữ cảnh ngôn ngữ và bản dịch |
| `frontend/src/utils` | Helper hiển thị metadata |
| `docs/features` | Tài liệu theo từng chức năng |
| `docs/final_report` | Báo cáo tốt nghiệp và file sơ đồ |

Lệnh chạy backend:

```bash
cd backend
npm run dev
```

Lệnh chạy frontend:

```bash
cd frontend
npm run dev
```

## 4.2. Xây dựng Backend

Backend được xây dựng theo mô hình route-controller-model-service. `server.js` cấu hình CORS, JSON body parser, static uploads và mount các route. Các route nghiệp vụ được bảo vệ bằng `requireAuth`, trừ các endpoint auth công khai như register, login, google login, forgot password và reset password. Route `/api/admin` được bảo vệ thêm bằng `requireAdmin`.

### 4.2.1. Xây dựng API xác thực

API xác thực nằm trong `backend/src/routes/auth.routes.js` và `backend/src/controllers/auth.controller.js`. Khi đăng ký local, backend kiểm tra name, email và password. Email được chuyển lowercase và trim trong schema. Password được hash bằng bcrypt trước khi lưu. Khi đăng nhập, backend tìm user theo email, kiểm tra trạng thái tài khoản, so sánh mật khẩu bằng bcrypt và trả JWT nếu hợp lệ.

Đăng nhập Google sử dụng `google-auth-library`. Frontend nhận credential từ Google button và gửi về backend. Backend xác minh token, kiểm tra email đã verified từ Google, sau đó tìm user theo email. Nếu email đã tồn tại, backend liên kết googleId và avatar nếu cần. Nếu chưa tồn tại, backend tạo user mới với `authProvider = google`, `googleId`, `avatarUrl` và mật khẩu ngẫu nhiên đã hash để phù hợp với schema bắt buộc password.

Chức năng quên mật khẩu sử dụng OTP. Backend tạo mã 6 chữ số, hash mã bằng SHA-256, lưu vào `resetPasswordToken` và thời hạn vào `resetPasswordExpires`. Mã thô chỉ được gửi qua email bằng `mail.service.js`; database không lưu OTP thô. Khi reset, backend hash mã người dùng nhập và so sánh với giá trị đã lưu. Nếu hợp lệ và chưa hết hạn, backend cập nhật password mới bằng bcrypt và xóa token reset.

### 4.2.2. Xây dựng API quản lý hồ sơ người dùng

Hồ sơ người dùng trong project có hai lớp. Lớp thứ nhất là thông tin cơ bản trong model User, được cập nhật qua `/api/auth/profile` và onboarding. Lớp này gồm name, gender, birthYear, birthDate, city và language. Lớp thứ hai là hồ sơ cá nhân hóa trong `StyleProfile` và `BodyProfile`, được xử lý qua `/api/profile`, `/api/profile/style` và `/api/profile/body`.

Việc tách StyleProfile và BodyProfile khỏi User giúp schema User không bị phình quá lớn. User chịu trách nhiệm xác thực và thông tin tài khoản, còn profile mở rộng phục vụ recommendation. Hồ sơ phong cách lưu các style/màu/fit ưa thích hoặc muốn tránh, mức độ nổi bật, dịp thường mặc và ghi chú. Hồ sơ vóc dáng lưu chiều cao, cân nặng, dáng người, fit preference và comfort notes. Dữ liệu này là nền cho cá nhân hóa ở các chức năng nâng cao.

### 4.2.3. Xây dựng API upload và phân tích trang phục

Upload có hai endpoint chính. Endpoint `/api/upload/analyze` nhận một ảnh, dùng multer để xử lý multipart và gọi logic phân tích ảnh. Kết quả trả về là metadata nháp. Endpoint `/api/upload` nhận tối đa 3 ảnh và metadata đã duyệt để tạo WardrobeItem. Cách tách hai bước này giúp người dùng kiểm tra AI trước khi lưu dữ liệu chính thức.

Model WardrobeItem lưu `originalName`, `image_url`, `image_hash`, `category`, `hex_colors`, `detected_tags`, `pattern`, `season`, `occasion`, `material`, `style`, `fit`, `length`, `warmth_level`, `color_family`, `isFavorite`, `metadata_source`, `last_worn_date` và `createdAt`. `image_hash` là dHash 64-bit tạo từ ảnh local, chỉ dùng để cảnh báo ảnh gần trùng trong Dọn tủ; nếu tạo hash lỗi, upload vẫn không bị chặn. Các trường này được dùng lại ở gần như toàn bộ hệ thống, nên chất lượng metadata ảnh hưởng trực tiếp đến chất lượng recommendation, cleanup và report.

### 4.2.4. Xây dựng API quản lý tủ đồ

Nhóm API `/api/wardrobe` cho phép lấy danh sách item, lấy analytics, lấy report, cập nhật item, toggle favorite và xóa item. Khi lấy danh sách, frontend có thể sử dụng các bộ lọc metadata để xem nhóm đồ mong muốn. Khi cập nhật item, backend chỉ cập nhật item thuộc user hiện tại. Khi xóa, backend cũng kiểm tra ownership thông qua userId.

Wardrobe analytics và report khai thác dữ liệu tủ đồ để trả về tổng quan. Các thông tin như tổng số món, phân bố category, màu chủ đạo, mùa, dịp, món ít mặc hoặc khoảng trống giúp người dùng hiểu tủ đồ thay vì chỉ nhìn danh sách ảnh.

### 4.2.5. Xây dựng API gợi ý outfit

Gợi ý outfit là chức năng trung tâm của hệ thống. Backend trong `recommendation.controller.js` lấy tủ đồ của user, chia item theo vai trò, tạo candidate outfit, chấm điểm và trả outfit có explanation. Các điểm thành phần gồm màu, dịp, thời tiết, độ mới và phong thủy nếu bật. Model Outfit lưu `items`, `occasion`, `source`, `explanation`, `scores`, `isFavorite`, `wornDate` và timestamps.

Điểm quan trọng là hệ thống không để AI tự phối từ dữ liệu thô hoàn toàn. Backend tạo candidate trước, sau đó nếu Groq khả dụng sẽ gửi candidate đã chấm điểm để AI chọn và viết giải thích. Nếu Groq lỗi, hết hạn key hoặc response không đúng định dạng, backend dùng fallback scoring. Nhờ đó, người dùng vẫn nhận được gợi ý ngay cả khi AI không hoạt động.

Trong trường hợp ngữ cảnh thể thao như đá bóng, hệ thống ưu tiên outfit thoáng mát trong tủ hiện có, nhưng đồng thời có thể đưa ra `wishlistAdvice` để nhắc người dùng chuẩn bị thêm giày đá bóng/futsal, áo đá bóng hoặc quần short thể thao nếu tủ đồ đang thiếu. Frontend hiển thị CTA liên kết sang trang Cần mua với URL dạng `/wishlist?goal=sport&mode=ai&detail=football`.

Sau khi outfit được hiển thị, người dùng có thể phản hồi hợp gu/chưa hợp hoặc đánh giá 1–5 sao. `RecommendationFeedback` cùng WearLog có rating, item yêu thích và StyleProfile được `personalization.service.js` tổng hợp thành affinity cho style, màu, fit, category, mùa và dịp. Lớp này chỉ điều chỉnh score candidate từ -18 đến 18 điểm, vì vậy không thay thế rule cứng về thời tiết hoặc ngữ cảnh. Khi bấm đổi món, backend cũng ghi event `replace` có trọng số nhẹ cho item bị thay.

### 4.2.6. Xây dựng API kế hoạch outfit

Kế hoạch outfit nằm trong cùng nhóm route recommendation nhưng được xử lý bởi `outfitPlan.controller.js`. Người dùng chọn dịp, customOccasion, thời gian và địa điểm. Backend tạo kế hoạch, lấy thời tiết hoặc dự báo phù hợp, tạo outfitSnapshot và lưu vào OutfitPlan. Khi người dùng mở danh sách kế hoạch, backend có thể refresh kế hoạch active nếu đến thời điểm cần cập nhật weather.

OutfitPlan lưu dữ liệu Mixed cho weather, outfitSnapshot và fengShui. Đây là thiết kế phù hợp với dữ liệu snapshot vì cấu trúc kết quả gợi ý có thể phong phú hơn một reference đơn giản.

### 4.2.7. Xây dựng API lịch mặc

WearLog cho phép người dùng ghi nhận outfit hoặc item đã mặc. Mỗi log có userId, outfitId, itemIds, wornDate, occasion, rating và notes. Dữ liệu lịch mặc được dùng để thống kê thói quen và hỗ trợ các chức năng khác. Khi một outfit được đánh dấu đã mặc, backend có thể cập nhật `last_worn_date` cho item để recommendation và cleanup biết món nào gần đây đã được sử dụng.

Lịch mặc làm cho hệ thống chuyển từ quản lý tĩnh sang quản lý động. Nếu không có WearLog, hệ thống chỉ biết người dùng sở hữu món gì. Khi có WearLog, hệ thống biết thêm món nào thực sự được dùng, món nào bị bỏ quên và outfit nào phù hợp với thói quen.

### 4.2.8. Xây dựng API wishlist

Wishlist phục vụ bài toán mua sắm có định hướng. Backend có API liệt kê wishlist, tạo item, import suggestions, cập nhật status và xóa. Model WishlistItem lưu title, category, color_family, season, priority, reason, source và status. Status gồm open, bought và dismissed để người dùng dùng wishlist như checklist.

API `/api/wishlist/suggestions` phân tích tủ đồ hiện tại, mục tiêu người dùng chọn và danh sách đã lưu để đề xuất món nên mua. Với mục tiêu thể thao và detail football, hệ thống ưu tiên các món chuyên dụng cho đá bóng như giày đá bóng/futsal, áo đá bóng/training và quần short thể thao. Đây là điểm liên kết giữa trang Outfit và trang Cần mua: khi outfit hiện tại chỉ là lựa chọn tốt nhất trong tủ nhưng chưa thật sự tối ưu cho đá bóng, hệ thống hướng người dùng sang wishlist để cải thiện tủ đồ ngoài đời.

### 4.2.9. Xây dựng API lookbook

LookbookCollection cho phép người dùng tạo album outfit. Mỗi collection có name, slug, description, coverColor và outfitIds. Backend đảm bảo slug unique theo userId. Người dùng có thể tạo collection, cập nhật thông tin, thêm outfit, bỏ outfit và xóa collection.

Lookbook giúp người dùng lưu các bộ phối theo chủ đề. Nếu Outfit History là danh sách theo thời gian, Lookbook là lớp tổ chức theo bộ sưu tập. Điều này phù hợp với nhu cầu xem lại các outfit đẹp, outfit đi làm, outfit đi chơi hoặc outfit theo mùa.

### 4.2.10. Xây dựng API báo cáo, insight và màu sắc

Wardrobe report lấy dữ liệu tủ đồ và lịch mặc để tạo tổng quan về tủ đồ. Insight cá nhân kết hợp tủ đồ, wishlist, wear log và outfit để đưa ra nhận xét dạng summary và gợi ý tuần. Color harmony dùng `backend/src/services/colorTheory.js` để chấm điểm phối màu giữa hai item dựa trên màu hex và lý thuyết màu.

Các chức năng này có điểm chung là không tạo dữ liệu mới lớn mà khai thác dữ liệu đã có. Chúng giúp người dùng nhìn thấy bức tranh tổng thể: tủ đồ có cân bằng không, màu nào đang chiếm ưu thế, nhóm nào thiếu, món nào nên tận dụng và màu nào phối tốt.

### 4.2.11. Xây dựng API dọn tủ thông minh

Dọn tủ thông minh là một chức năng quan trọng vì nó giúp tối ưu hóa tủ đồ thay vì chỉ khuyến khích mua thêm. Backend phân tích toàn bộ WardrobeItem của user, kết hợp lịch mặc và hồ sơ phong cách để tạo các nhóm cần xem lại. Nhóm có thể là trùng vai trò, cùng category/style/color/season/length, món ít mặc hoặc món lệch phong cách.

Logic dọn tủ cần tránh kết luận đơn giản. Ví dụ, hai quần cùng màu xám nhưng một quần dài và một quần short không nên bị xem là trùng chỉ vì cùng màu. Vì vậy backend xét vai trò phối đồ, độ dài, mùa, dịp và style. Frontend hiển thị nhóm phân tích với lý do chi tiết, item so sánh và khả năng tick chọn item. Tên hiển thị của item được chuẩn hóa để tránh lộ tên file upload thô.

Ngoài so sánh metadata, hệ thống còn có lớp phát hiện ảnh gần trùng bằng dHash 64-bit trong `imageHash.service.js`. Với ảnh local chưa có `image_hash`, backend tạo hash bổ sung khi người dùng quét Dọn tủ. Hai ảnh chỉ được so sánh khi cùng loại đồ, cùng vai trò độ dài và cùng vai trò mùa; khoảng cách Hamming tối đa là 4, hoặc tối đa là 1 nếu khác nhóm màu. Kết quả chỉ là cảnh báo để người dùng mở chi tiết đối chiếu, không tự động xóa trang phục.

### 4.2.12. Xây dựng API thử đồ ảo

Try-on sử dụng `tryon.controller.js`, `tryOnProvider.js` và model TryOnSession. Người dùng upload ảnh người và chọn 1-2 item. Backend lưu ảnh người, lấy item thuộc user, chuẩn bị garments và gọi provider. Nếu người dùng chọn hai món, hệ thống thử theo chuỗi, thường là món trên trước rồi quần sau. Kết quả được lưu vào TryOnSession với provider, status, resultImageUrl, prompt, note và error nếu có.

Chức năng này phụ thuộc mạnh vào provider bên ngoài và chất lượng ảnh đầu vào. Ảnh toàn thân thường cho kết quả tốt nhất, đặc biệt khi thử cả áo và quần. Ảnh chân dung có thể không đủ vùng cơ thể để thử quần hoặc outfit đầy đủ. Project hiện tại có thông báo frontend yêu cầu ảnh rõ mặt và thân trên/toàn thân, nhưng chưa có bước computer vision local để tự xác định ảnh có đủ toàn thân hay không.

### 4.2.13. Xây dựng API quản trị

Admin dashboard được bảo vệ bằng `requireAuth` và `requireAdmin`. Admin có thể xem dashboard, danh sách user, khóa/mở tài khoản, đổi role, đổi mật khẩu user, xem audit logs và quản lý taxonomy. Taxonomy hiện gồm các type như category, style, occasion, color_family, season, fit và pattern. AuditLog lưu actorId, actorRole, action, targetType, targetId và metadata để theo dõi thao tác quản trị.

Dashboard còn có endpoint `GET /api/admin/service-status` để kiểm tra nhanh khả năng vận hành khi demo. Service kiểm tra MongoDB bằng lệnh ping, kiểm tra từng Groq key bằng `models.list`, đồng thời kiểm tra việc có cấu hình LightX, OpenWeather và SMTP. Kết quả chỉ trả trạng thái, số lượng key hợp lệ và model phản hồi; khóa bí mật không được gửi về frontend. Dữ liệu trạng thái được cache 45 giây, còn nút kiểm tra lại dùng `refresh=true` để bỏ qua cache.

Chức năng quản trị giúp hệ thống có lớp vận hành cơ bản. Dù project chủ yếu phục vụ user cá nhân, admin vẫn cần khả năng xử lý tài khoản bị khóa, phân quyền và quản lý danh mục metadata.

## 4.3. Xây dựng cơ sở dữ liệu

Cơ sở dữ liệu được xây dựng bằng Mongoose model trong `backend/src/models`. Bảng 4.3 tóm tắt các model và trường chính.

| Model | Trường chính |
| --- | --- |
| User | name, email, password, authProvider, googleId, avatarUrl, gender, birthYear, birthDate, role, status, language, lastLoginAt, onboardingCompleted, resetPasswordToken, resetPasswordExpires |
| WardrobeItem | userId, originalName, image_url, category, hex_colors, detected_tags, pattern, season, occasion, material, style, fit, length, warmth_level, color_family, isFavorite, metadata_source, last_worn_date |
| StyleProfile | userId, preferredStyles, avoidStyles, preferredColors, avoidColors, preferredFits, boldnessLevel, commonOccasions, notes |
| BodyProfile | userId, heightCm, weightKg, bodyShape, fitPreference, comfortNotes |
| Outfit | userId, items, occasion, source, explanation, scores, isFavorite, wornDate |
| OutfitPlan | userId, title, occasion, customOccasion, scheduledAt, location, weather, outfitSnapshot, source, fengShui, status |
| WearLog | userId, outfitId, itemIds, wornDate, occasion, rating, notes |
| WishlistItem | userId, title, category, color_family, season, priority, reason, source, status |
| LookbookCollection | userId, name, slug, description, coverColor, outfitIds |
| TryOnSession | userId, personImageUrl, resultImageUrl, provider, status, itemIds, prompt, note, error |
| Taxonomy | type, code, label, description, sortOrder, isActive, createdBy |
| AuditLog | actorId, actorRole, action, targetType, targetId, metadata |

Mongoose schema đóng vai trò như hàng rào dữ liệu. Một số trường có enum để tránh giá trị ngoài phạm vi, ví dụ role của User chỉ gồm user/admin, status của User chỉ gồm active/locked, priority của WishlistItem chỉ gồm high/medium/low. Một số trường có maxlength như reason, notes hoặc comfortNotes để tránh nhập dữ liệu quá dài. Một số collection có index để tăng hiệu quả truy vấn theo userId và trạng thái.

## 4.4. Xây dựng Frontend

Frontend được xây dựng bằng React. `App.jsx` định nghĩa route và bọc ứng dụng bằng `I18nProvider`, `AuthProvider` và `WeatherProvider`. `Navbar` và `FloatingAddButton` là component dùng chung. Các trang chính nằm trong `frontend/src/pages`.

Bảng 4.2 trình bày các route frontend.

| Route | Trang |
| --- | --- |
| `/` | Landing |
| `/login` | Login |
| `/onboarding` | Onboarding |
| `/profile` | Profile |
| `/dashboard` | Dashboard |
| `/wardrobe` | Wardrobe |
| `/add-item` | AddItem |
| `/recommendation` | Recommendation |
| `/outfit-plans` | OutfitPlanner |
| `/packing-list` | PackingList |
| `/wear-history` | WearHistory |
| `/wishlist` | Wishlist |
| `/lookbook` | Lookbook |
| `/wardrobe-report` | WardrobeReport |
| `/insights` | Insight |
| `/outfit-history` | OutfitHistory |
| `/try-on` | VirtualTryOn |
| `/color-harmony` | ColorHarmony |
| `/cleanup` | WardrobeCleanup |
| `/admin` | AdminDashboard |

### 4.4.1. Giao diện đăng nhập/đăng ký

Trang Login xử lý nhiều mode: đăng nhập, đăng ký, quên mật khẩu và nhập mã reset. Giao diện cũng tích hợp đăng nhập Google. Với tài khoản local, hệ thống cho phép đăng ký bằng email theo định dạng hợp lệ. Nếu email đó là email thật và SMTP cấu hình đúng, người dùng có thể nhận mã reset khi quên mật khẩu. Nếu là email giả dùng cho demo, tài khoản vẫn có thể đăng nhập bằng mật khẩu đã tạo nhưng không thể tự nhận OTP để khôi phục mật khẩu.

### 4.4.2. Giao diện onboarding và profile

Onboarding giúp lấy thông tin ban đầu để cá nhân hóa. Profile cho phép người dùng cập nhật thông tin phong cách và vóc dáng. Đây là phần quan trọng vì gợi ý outfit không nên chỉ dựa vào tủ đồ mà còn cần hiểu sở thích cá nhân, màu muốn tránh, fit ưa thích và mức độ nổi bật người dùng chấp nhận.

### 4.4.3. Giao diện tủ đồ và thêm trang phục

Trang AddItem sử dụng UploadBox để chọn ảnh, phân tích AI, chỉnh metadata và lưu item. Trang Wardrobe hiển thị danh sách item, bộ lọc và thao tác cập nhật/xóa/yêu thích. Giao diện tủ đồ đóng vai trò là nơi người dùng kiểm tra dữ liệu nền, vì metadata đúng hay sai sẽ ảnh hưởng trực tiếp đến các chức năng thông minh.

### 4.4.4. Giao diện gợi ý outfit

Trang Recommendation cho phép chọn dịp nhanh, nhập custom occasion, chọn chi tiết thể thao, bật phong thủy, chọn ngày và tạo gợi ý. Kết quả hiển thị theo vai trò trang phục như phần trên, phần dưới, giày hoặc áo khoác. Bên cạnh ảnh item, hệ thống hiển thị điểm tổng, lý do gợi ý và điểm thành phần.

Khối phản hồi trên kết quả outfit cho phép người dùng chọn “Hợp gu”, “Chưa hợp” hoặc đánh giá từ 1 đến 5 sao. Sau khi phản hồi được lưu, giao diện hiển thị số tín hiệu đã học và phần điều chỉnh gu cá nhân trong lần gợi ý tiếp theo. Cách thể hiện này giúp người dùng hiểu rằng phản hồi chỉ tinh chỉnh thứ tự ưu tiên, không làm hệ thống bỏ qua điều kiện cứng như thời tiết hoặc dịp mặc.

Một cải tiến đã được thực hiện là lưu draft kết quả vào `sessionStorage`. Đây là chi tiết UX quan trọng: người dùng có thể tạo outfit, đọc gợi ý, sau đó chuyển sang trang khác như Cần mua hoặc Tủ đồ, khi quay lại vẫn thấy kết quả cũ. Draft được gắn theo user để tránh lẫn dữ liệu giữa các tài khoản.

### 4.4.5. Giao diện wishlist

Trang Wishlist có các mục tiêu như tủ đồ cân bằng, đi làm nhiều hơn, đi chơi cuối tuần, du lịch biển, thể thao, tiệc tùng/sự kiện và du lịch gọn vali. Người dùng có thể chọn nguồn gợi ý AI hoặc rule hệ thống. Trang hỗ trợ đọc query params từ URL để nhận liên kết từ trang Outfit, ví dụ trường hợp đá bóng sẽ mở mục tiêu thể thao và detail football.

Giao diện wishlist không chỉ hiển thị danh sách gợi ý mà còn có khu vực chẩn đoán tủ đồ và danh sách đã lưu. Người dùng có thể thêm một gợi ý hoặc thêm tất cả gợi ý vào checklist, sau đó chuyển trạng thái thành đã mua hoặc đã bỏ qua.

### 4.4.6. Giao diện dọn tủ thông minh

Trang WardrobeCleanup được thiết kế để người dùng xem các nhóm cần cân nhắc, đọc lý do chi tiết và so sánh các item trong cùng nhóm. Giao diện cho phép tick chọn item bằng cách bấm vào card hoặc item so sánh. Việc đặt item so sánh ngay dưới lý do giúp người dùng hiểu vì sao một món bị đề xuất xem lại, thay vì nhận một lời khuyên mơ hồ.

Nhóm ảnh gần trùng được nhận diện bằng nhãn riêng, hiển thị mức tương đồng và nhắc người dùng chỉ tick món là bản trùng, ảnh upload lặp hoặc không còn sử dụng. Khi giao diện chuyển sang theme tối theo thời tiết, các card của trang Dọn tủ vẫn dùng nền sáng và màu chữ tương phản để bảo đảm khả năng đọc.

Tên hiển thị của item được xử lý thân thiện hơn, không lấy tên file upload thô làm tiêu đề chính. Điều này giúp giao diện chuyên nghiệp, đồng thời tránh việc tên file như `goods_479816_sub14_3x4.avif` xuất hiện quá lộ liễu.

### 4.4.7. Giao diện thử đồ ảo

Trang VirtualTryOn gồm vùng chọn ảnh người, vùng chọn item và vùng kết quả. Người dùng có thể chọn một món hoặc hai món. Khi chọn hai món, backend thử theo chuỗi. Giao diện hiển thị provider và note để người dùng biết phiên thử đồ được xử lý như thế nào. Chức năng hoạt động tốt nhất với ảnh toàn thân; với ảnh nửa thân hoặc chân dung, kết quả phụ thuộc provider và loại item được chọn.

### 4.4.8. Giao diện báo cáo, insight, lịch mặc và lookbook

Các trang WardrobeReport, Insight, WearHistory, OutfitHistory và Lookbook tạo thành nhóm theo dõi sau khi người dùng đã có dữ liệu. WearHistory ghi nhận lịch mặc. OutfitHistory lưu outfit đã tạo. Lookbook tổ chức outfit thành album. WardrobeReport và Insight chuyển dữ liệu thành nhận xét, thống kê và gợi ý.

## 4.5. Xây dựng chức năng thông minh

### 4.5.1. Phân tích trang phục bằng AI

Khi người dùng upload ảnh, hệ thống có thể gọi Groq để phân tích metadata. Tuy nhiên, metadata AI chỉ là nháp. Người dùng có thể chỉnh lại category, color_family, style, season, occasion, material, pattern, fit, length và các trường liên quan trước khi lưu. Đây là lựa chọn thiết kế quan trọng vì nhận diện ảnh thời trang có thể sai, nhất là khi ảnh thiếu sáng, bị crop, nền phức tạp hoặc trang phục có kiểu dáng khó phân biệt.

### 4.5.2. Gợi ý phối đồ

Gợi ý phối đồ dựa trên việc chia item theo vai trò, tạo candidate và chấm điểm. Mỗi candidate được đánh giá theo nhiều tiêu chí. Điểm màu xem xét sự hài hòa giữa các nhóm màu. Điểm dịp xem item có phù hợp occasion hay custom occasion không. Điểm thời tiết xem item có phù hợp nhiệt độ, trạng thái nóng/lạnh/mưa không. Điểm độ mới khuyến khích dùng món chưa mặc gần đây. Điểm phong thủy được tính nếu người dùng bật tùy chọn.

Kết quả gợi ý không chỉ trả item mà còn trả explanation. Explanation giúp người dùng hiểu vì sao outfit được chọn. Ví dụ, khi đá bóng trong thời tiết nóng, hệ thống ưu tiên áo/quần thoáng, ngắn, nhẹ, đồng thời nhắc rằng đồ thường ngày chỉ là phương án tốt nhất trong tủ hiện tại và nên chuẩn bị đồ chuyên dụng nếu muốn chơi thể thao tốt hơn.

### 4.5.3. Gợi ý cần mua

Gợi ý cần mua được xây dựng từ phân tích khoảng trống tủ đồ. Nếu tủ chưa có giày, hệ thống có thể đề xuất giày sneaker trắng cho tủ đồ cân bằng. Nếu mục tiêu là đá bóng, hệ thống ưu tiên giày đá bóng/futsal, áo đá bóng/training và quần short thể thao. Nếu mục tiêu là đi làm, hệ thống ưu tiên món lịch sự, màu trung tính. Nếu mục tiêu là du lịch biển, hệ thống ưu tiên đồ thoáng, short, sáng màu và dễ xếp vali.

Điểm mạnh của wishlist là nó không tách rời outfit. Khi một outfit được tạo nhưng còn thiếu món phù hợp cho ngữ cảnh, người dùng có thể bấm CTA sang trang Cần mua. Điều này biến lời nhắc trong outfit thành một kế hoạch mua sắm cụ thể.

### 4.5.4. Dọn tủ thông minh

Dọn tủ thông minh tập trung vào tối ưu hóa tủ đồ. Hệ thống phân tích các nhóm item có nguy cơ trùng lặp bằng nhiều tiêu chí: category, style, color_family, season, occasion, length, fit và lịch mặc. Một nhóm bị xem là trùng mạnh khi các món cùng vai trò phối đồ và giống nhau ở nhiều thuộc tính quan trọng. Ngược lại, hệ thống tránh gộp các món chỉ giống màu nhưng khác vai trò sử dụng, chẳng hạn quần dài và quần short.

Lớp dHash bổ sung bằng chứng thị giác cho các ảnh local. Hash được tạo từ ảnh đã xoay đúng chiều, làm phẳng nền, thu nhỏ về 9×8, chuyển thang xám và so sánh 64 bit kề nhau. Đây không phải nhận diện ngữ nghĩa hay nhận diện sản phẩm trên Internet; nó phù hợp để tìm ảnh upload bị lặp hoặc gần giống. Vì vậy, kết quả vẫn được trình bày như một khuyến nghị cần xem lại thay vì quyết định xóa tự động.

Hệ thống cũng phát hiện món ít mặc hoặc lệch phong cách. Một item lâu chưa mặc có thể không cần xóa ngay, nhưng đáng xem lại. Một item lệch style so với hồ sơ người dùng có thể khó phối với tủ đồ hiện tại. Với ảnh local, hệ thống tạo dHash 64-bit và chỉ so cặp cùng loại, độ dài, vai trò mùa; khoảng cách Hamming rất thấp tạo card ảnh gần trùng để đối chiếu. Giao diện trình bày lý do và item so sánh để người dùng tự quyết định thay vì để hệ thống tự xóa.

### 4.5.5. Thử đồ ảo

Thử đồ ảo là chức năng tích hợp provider. Người dùng đưa ảnh người và item trong tủ đồ, backend gọi provider để sinh ảnh kết quả. Project hỗ trợ chọn một hoặc hai item. Với hai item, hệ thống thử theo chuỗi để phủ món trên và món dưới. Đây là chức năng có giá trị trình diễn cao, nhưng cũng có giới hạn: chất lượng ảnh đầu vào và năng lực provider quyết định phần lớn kết quả.

### 4.5.6. Chấm điểm phối màu

Chấm điểm phối màu sử dụng service `colorTheory.js`. Người dùng chọn hai item, backend lấy màu hex và tính điểm hài hòa. Kết quả giúp người dùng hiểu cặp màu nào dễ phối, cặp nào cần tiết chế phụ kiện hoặc dùng một món làm điểm nhấn. Chức năng này hỗ trợ cả outfit recommendation và quyết định phối đồ thủ công.

### 4.5.7. Packing list

Packing list tạo danh sách hành lý dựa trên địa điểm, thời gian, loại chuyến đi, thời tiết và tủ đồ. Backend chọn các nhóm item phù hợp để người dùng chuẩn bị khi đi du lịch. Chức năng này cho thấy dữ liệu tủ đồ có thể được tái sử dụng ngoài việc mặc hằng ngày.

## 4.6. Tích hợp các thành phần hệ thống

Quá trình tích hợp tập trung vào việc đảm bảo các module dùng chung một nguồn dữ liệu. WardrobeItem là nguồn dữ liệu trung tâm. Recommendation đọc WardrobeItem để tạo outfit. WearLog cập nhật lịch sử sử dụng của item. Wishlist đọc WardrobeItem để phát hiện khoảng trống. Cleanup đọc WardrobeItem và WearLog để đề xuất xem lại. Try-on đọc WardrobeItem để lấy ảnh garment. Report và Insight đọc WardrobeItem cùng các collection liên quan để tổng hợp.

Ở frontend, tích hợp được thực hiện qua route và state. Người dùng có thể đi từ Outfit sang Wishlist bằng CTA, từ Wishlist thêm món vào danh sách cần mua, từ Outfit lưu vào History, từ History ghi đã mặc, từ WearHistory tạo dữ liệu cho Cleanup và Insight. Các trang không chỉ tồn tại riêng lẻ mà bổ sung dữ liệu cho nhau.

## 4.7. Triển khai hệ thống

Trong môi trường phát triển, backend và frontend chạy riêng. Backend cần file `.env` chứa MongoDB URI, JWT secret, API key và các cấu hình provider nếu dùng. Frontend cần cấu hình URL API và Google client ID nếu dùng Google login. Khi triển khai thực tế, cần thay local uploads bằng storage bền vững hơn, cấu hình HTTPS, domain, CORS chặt chẽ, backup database và quản lý secret bằng môi trường triển khai thay vì để trong file local.

Project hiện tại phù hợp để chạy demo local và đánh giá chức năng. Backend đã có `/health` để kiểm tra server hoạt động. Frontend build bằng `npm run build`. Tuy nhiên, để triển khai production chính thức cần bổ sung pipeline build/deploy, kiểm thử tự động, logging, monitoring và chiến lược lưu file lâu dài.

\newpage

# CHƯƠNG 5. KIỂM THỬ VÀ ĐÁNH GIÁ

## 5.1. Mục tiêu kiểm thử

Mục tiêu kiểm thử là xác nhận các chức năng chính hoạt động đúng theo yêu cầu, dữ liệu người dùng được tách theo tài khoản, các API quan trọng trả kết quả phù hợp, giao diện không bị lỗi hiển thị nghiêm trọng và hệ thống vẫn có phản hồi khi AI hoặc provider bên ngoài không khả dụng. Vì project hiện tại chưa có bộ test tự động hoàn chỉnh, kiểm thử chủ yếu được thực hiện bằng build frontend, kiểm tra syntax backend và kiểm thử thủ công theo luồng người dùng.

Kiểm thử trong đồ án không chỉ nhằm tìm lỗi giao diện mà còn nhằm đánh giá logic nghiệp vụ. Ví dụ, chức năng dọn tủ phải phân biệt trùng màu thật sự với trùng màu nhưng khác vai trò mùa/dịp. Chức năng outfit phải lưu draft khi chuyển trang. Chức năng wishlist phải nhận detail football từ URL để đề xuất giày đá bóng và đồ chuyên dụng.

## 5.2. Phương pháp kiểm thử

Phương pháp kiểm thử gồm kiểm thử đơn luồng trên giao diện, kiểm thử API bằng thao tác frontend, kiểm thử build/lint và kiểm thử tình huống lỗi. Kiểm thử đơn luồng xác nhận từng chức năng hoạt động trong điều kiện dữ liệu hợp lệ. Kiểm thử API xác nhận route đúng, cần token ở các endpoint private và trả response phù hợp. Kiểm thử tình huống lỗi tập trung vào AI key hết hạn, email giả không nhận OTP, ảnh upload không phù hợp hoặc tủ đồ thiếu item.

Ở mức kỹ thuật, frontend được kiểm tra bằng `npm run build` và `npm run lint`. Backend được kiểm tra syntax bằng `node --check` trên các file quan trọng. Tài liệu được kiểm tra bằng scan encoding, scan đường dẫn source và xuất thử DOCX bằng Pandoc.

## 5.3. Kiểm thử chức năng

Bảng 5.1 trình bày các kịch bản kiểm thử chức năng tiêu biểu.

| STT | Chức năng | Input/Thao tác | Kết quả mong đợi | Kết quả |
| --- | --- | --- | --- | --- |
| 1 | Đăng ký local | Nhập name, email đúng định dạng, password hợp lệ | Tạo tài khoản, trả token, vào onboarding/dashboard | Đạt |
| 2 | Đăng nhập local | Email/mật khẩu hợp lệ | Đăng nhập thành công, lưu token/user | Đạt |
| 3 | Đăng nhập sai mật khẩu | Email đúng, mật khẩu sai | Backend trả lỗi, không cấp token | Đạt |
| 4 | Đăng nhập Google | Credential Google hợp lệ | Backend xác minh, tạo/liên kết user, trả token | Đạt khi cấu hình Google đúng |
| 5 | Quên mật khẩu | Email thật đã đăng ký | Gửi OTP nếu SMTP cấu hình đúng | Đạt trong phạm vi cấu hình |
| 6 | Quên mật khẩu email giả | Email demo không nhận thư | Không thể tự lấy OTP ngoài đời | Đúng giới hạn thiết kế |
| 7 | Onboarding | Nhập thông tin cơ bản | Cập nhật user và đánh dấu onboardingCompleted | Đạt |
| 8 | Upload phân tích ảnh | Chọn một ảnh trang phục | AI trả metadata nháp hoặc fallback | Đạt |
| 9 | Lưu trang phục | Chọn tối đa 3 ảnh và metadata đã duyệt | Tạo WardrobeItem thuộc user | Đạt |
| 10 | Lọc tủ đồ | Chọn category/style/màu | Danh sách item thay đổi theo bộ lọc | Đạt |
| 11 | Sửa item | Cập nhật metadata một món | Dữ liệu lưu lại trong MongoDB | Đạt |
| 12 | Yêu thích item | Bấm favorite | Trạng thái isFavorite thay đổi | Đạt |
| 13 | Xóa item | Bấm xóa một món thuộc user | Item bị xóa khỏi tủ | Đạt |
| 14 | Tạo outfit | Chọn dịp và bấm tạo gợi ý | Trả outfit, điểm số và explanation | Đạt |
| 15 | AI lỗi khi gợi ý | API Groq lỗi/hết key | Hệ thống dùng fallback, vẫn trả gợi ý | Đạt |
| 16 | Outfit đá bóng thiếu đồ chuyên dụng | Tủ đồ không có giày/đồ đá bóng | Outfit chọn món thoáng nhất và hiển thị gợi ý cần mua | Đạt |
| 17 | Chuyển trang sau khi tạo outfit | Tạo outfit, chuyển trang, quay lại | Draft outfit được khôi phục từ sessionStorage | Đạt |
| 18 | Đổi món trong outfit | Bấm đổi áo/quần | Hệ thống chọn món thay thế phù hợp nếu có | Đạt |
| 19 | Lưu outfit | Bấm lưu outfit | Tạo bản ghi Outfit | Đạt |
| 20 | Đánh dấu đã mặc | Bấm đã mặc | Outfit có wornDate, item cập nhật last_worn_date | Đạt |
| 21 | Lịch mặc | Ghi item đã mặc kèm rating/notes | Tạo WearLog | Đạt |
| 22 | Wishlist cân bằng | Chọn mục tiêu tủ đồ cân bằng | Gợi ý món nền tảng như giày nếu tủ thiếu | Đạt |
| 23 | Wishlist đá bóng | Mở URL có detail football | Gợi ý giày đá bóng/futsal và đồ thể thao chuyên dụng | Đạt |
| 24 | Lookbook | Tạo collection và thêm outfit | Outfit xuất hiện trong collection | Đạt |
| 25 | Báo cáo tủ đồ | Mở WardrobeReport | Hiển thị thống kê/gap từ dữ liệu tủ đồ | Đạt |
| 26 | Insight | Mở Insight | Hiển thị insight từ tủ đồ, lịch mặc và wishlist | Đạt |
| 27 | Color harmony | Chọn hai item | Trả điểm phối màu và gợi ý | Đạt |
| 28 | Packing list | Nhập chuyến đi | Trả danh sách hành lý theo tủ đồ/thời tiết | Đạt |
| 29 | Cleanup | Mở Dọn tủ | Hiển thị nhóm trùng/ít mặc/lệch style, có item so sánh | Đạt |
| 30 | Bulk delete cleanup | Tick item và xóa | Xóa các item đã chọn thuộc user | Đạt |
| 31 | Try-on một món | Chọn ảnh người và một item | Lưu TryOnSession và hiển thị kết quả nếu provider thành công | Đạt tùy provider |
| 32 | Try-on hai món | Chọn ảnh người, áo và quần | Thử theo chuỗi và lưu kết quả | Đạt tùy provider |
| 33 | Admin user | Admin khóa/mở user | Cập nhật status và ghi audit log | Đạt |
| 34 | Admin taxonomy | Admin tạo/sửa taxonomy | Lưu taxonomy và ghi audit log | Đạt |
| 35 | Tình trạng dịch vụ | Admin kiểm tra lại trạng thái | Hiển thị trạng thái MongoDB, Groq, LightX, OpenWeather, SMTP mà không lộ key | Đạt |
| 36 | Phản hồi outfit | Chọn hợp gu/chưa hợp hoặc đánh giá sao | Lưu RecommendationFeedback, lần gợi ý sau nhận được điều chỉnh gu cá nhân | Đạt |
| 37 | Ảnh gần trùng | Hai ảnh local cùng loại, vai trò độ dài và mùa | Tạo cảnh báo dHash để người dùng đối chiếu; không tự xóa item | Đạt |

## 5.4. Kiểm thử API

Bảng 5.2 trình bày các nhóm API cần kiểm thử.

| Nhóm API | Kịch bản | Kết quả mong đợi |
| --- | --- | --- |
| Auth | Register/login/google/me/profile/change-password/forgot/reset | Validate input, trả token hoặc lỗi rõ ràng |
| Upload | Analyze và save ảnh | Nhận multipart, lưu file, trả metadata/item |
| Wardrobe | GET/PUT/DELETE/favorite/analytics/report | Chỉ thao tác dữ liệu của user hiện tại |
| Recommendation | Generate/replace/feedback/save/history/favorite/worn/delete | Trả outfit, lưu lịch sử, ghi phản hồi và cập nhật trạng thái |
| Plans | List/create/refresh/delete | Lưu kế hoạch, refresh weather/outfit khi cần |
| Wear logs | List/stats/create/delete | Lưu lịch mặc và thống kê |
| Wishlist | Suggestions/list/create/import/update/delete | Gợi ý và quản lý checklist cần mua |
| Lookbook | CRUD collection, thêm/bỏ outfit | Quản lý bộ sưu tập outfit |
| Cleanup | Get/ai-scan/bulk delete | Phân tích metadata, phát hiện ảnh gần trùng bằng dHash và xóa theo danh sách |
| Try-on | List/create | Lưu phiên thử đồ và trả kết quả provider |
| Admin | Dashboard/service-status/users/taxonomies/audit logs | Chỉ admin truy cập được; trạng thái dịch vụ không trả khóa bí mật |

Trong kiểm thử API, điểm cần chú ý nhất là bảo vệ dữ liệu cá nhân. Một user không được đọc hoặc xóa item của user khác. Project xử lý bằng cách lấy userId từ `req.user` sau middleware xác thực, sau đó đưa userId vào điều kiện truy vấn. Với route admin, backend kiểm tra role trước khi cho phép thao tác.

## 5.5. Kiểm thử giao diện

Kiểm thử giao diện tập trung vào khả năng thao tác, hiển thị dữ liệu và giữ trạng thái. Các trang có nhiều dữ liệu như Tủ đồ, Cần mua, Dọn tủ, Báo cáo và Insight cần đảm bảo card không vỡ layout, text không bị tràn nghiêm trọng và các nút thao tác rõ nghĩa. Trang Try-on cần đảm bảo vùng chọn ảnh, vùng chọn đồ và vùng kết quả đủ dễ hiểu. Trang Outfit cần đảm bảo người dùng thấy rõ dịp đã chọn, weather badge, item đề xuất, điểm số, lý do, nút đổi món, nút lưu và CTA sang wishlist khi cần.

Một tình huống đã được cải thiện là khi người dùng đang xem outfit nhưng chuyển sang trang khác. Trước đây, khi quay lại trang Outfit, kết quả có thể mất vì state React bị reset khi component unmount. Hiện tại trang Recommendation lưu draft vào `sessionStorage`, nên trải nghiệm tự nhiên hơn. Trang Dọn tủ cũng được kiểm tra ở theme tối để bảo đảm phần nền sáng của card và màu chữ có độ tương phản đủ để đọc.

## 5.6. Kiểm thử hiệu năng

Ở quy mô đồ án, hiệu năng chủ yếu được đánh giá theo trải nghiệm local và số lượng dữ liệu demo. Các API đọc dữ liệu thường query theo userId. Một số schema có index, chẳng hạn WishlistItem index theo userId/status/priority, LookbookCollection unique index theo userId/slug, OutfitPlan index theo userId/scheduledAt/status. Upload giới hạn số lượng ảnh lưu mỗi lượt, giúp tránh request quá lớn.

Các chức năng AI có độ trễ phụ thuộc provider bên ngoài. Vì vậy hệ thống cần hiển thị loading và có fallback khi lỗi. Recommendation, wishlist và cleanup có logic rule để không chờ AI vô hạn hoặc trả rỗng khi key hết hạn. Try-on là chức năng có độ trễ cao hơn vì phải xử lý ảnh; hệ thống lưu session để người dùng xem lại kết quả.

## 5.7. Đánh giá hệ thống

Bảng 5.3 tóm tắt đánh giá hệ thống theo một số tiêu chí.

| Tiêu chí | Đánh giá |
| --- | --- |
| Mức độ hoàn thiện chức năng | Hệ thống có đầy đủ các module chính của quản lý tủ đồ thông minh |
| Tính đúng phạm vi | Project là web app React/Node/MongoDB, báo cáo bám theo mã nguồn hiện tại |
| Tính mở rộng | Cấu trúc route/controller/model/service giúp dễ thêm chức năng |
| Tính ổn định | Các chức năng AI quan trọng có fallback, giảm phụ thuộc API bên ngoài |
| Tính cá nhân hóa | Có style profile, body profile, weather, wear log, wishlist và feedback outfit điều chỉnh score có giới hạn |
| Khả năng quan sát dịch vụ | Admin kiểm tra được MongoDB, Groq và trạng thái cấu hình các provider mà không lộ secret |
| Trải nghiệm người dùng | Giao diện có nhiều trang nghiệp vụ, state outfit được giữ khi chuyển trang |
| Bảo mật cơ bản | Có bcrypt, JWT, requireAuth, requireAdmin, rate limit và OTP hash |
| Hạn chế | Chưa có test tự động đầy đủ, chưa có cloud storage, chưa có refresh token, try-on phụ thuộc provider |

## 5.8. Kết quả đạt được

Kết quả lớn nhất của đồ án là xây dựng được một hệ thống quản lý tủ trang phục có chuỗi chức năng tương đối đầy đủ. Người dùng có thể đăng ký, đăng nhập, cập nhật hồ sơ, upload ảnh, quản lý tủ đồ, tạo outfit, phản hồi mức độ phù hợp của outfit, lưu lịch sử, ghi lịch mặc, xem báo cáo, nhận insight, tạo wishlist, dọn tủ, thử đồ và quản lý lookbook. Admin có thể quản lý user, taxonomy và kiểm tra tình trạng dịch vụ.

Về mặt kỹ thuật, project đã thể hiện được khả năng tổ chức backend Express theo route/controller/model/service, sử dụng MongoDB/Mongoose để lưu dữ liệu, xây dựng frontend React nhiều trang, tích hợp API bên ngoài và xử lý fallback. Hệ thống cũng đã có một số cải tiến UX dựa trên trải nghiệm sử dụng thật, chẳng hạn CTA từ Outfit sang Wishlist, gợi ý đồ đá bóng chuyên dụng, lưu draft outfit và đặt tên hiển thị thân thiện trong Cleanup.

## 5.9. Hạn chế

Hệ thống vẫn còn một số hạn chế. Thứ nhất, chưa có bộ kiểm thử tự động đầy đủ cho backend và frontend; script test backend hiện chỉ thông báo chưa cấu hình automated tests. Thứ hai, ảnh upload đang lưu local, phù hợp demo nhưng chưa bền vững khi triển khai production. Thứ ba, hệ thống dùng JWT nhưng chưa có refresh token và cơ chế thu hồi token chi tiết. Thứ tư, chất lượng AI phụ thuộc API key, provider và định dạng response. Thứ năm, thử đồ ảo chưa có bước kiểm tra pose/crop local nên người dùng đưa ảnh chân dung, nửa thân hoặc ảnh không rõ người có thể làm kết quả kém.

Một hạn chế khác là taxonomy admin hiện là lớp quản trị metadata, nhưng không phải mọi dropdown trong frontend đều đọc động trực tiếp từ API taxonomy. Để hệ thống nhất quán hơn, giai đoạn phát triển tiếp theo có thể chuẩn hóa toàn bộ metadata frontend theo taxonomy backend.

\newpage

# CHƯƠNG 6. KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN

## 6.1. Kết quả đạt được

Đồ án đã xây dựng được ứng dụng web quản lý tủ trang phục thông minh với nhiều chức năng liên kết chặt chẽ. Hệ thống không chỉ cho phép lưu trữ quần áo mà còn phân tích và hỗ trợ người dùng ra quyết định. Các chức năng như gợi ý outfit, wishlist, cleanup, report, insight và try-on cho thấy dữ liệu tủ đồ có thể được khai thác theo nhiều hướng khác nhau.

Về mặt học thuật, đồ án thể hiện quá trình phân tích bài toán, xác định tác nhân, đặc tả yêu cầu, thiết kế kiến trúc, thiết kế dữ liệu, xây dựng API, xây dựng giao diện và kiểm thử. Project cũng cho thấy cách tích hợp AI vào hệ thống thực tế một cách có kiểm soát: AI được dùng để tăng chất lượng trải nghiệm, nhưng các luồng chính vẫn có rule fallback để đảm bảo hệ thống không dừng hoạt động khi API bên ngoài gặp lỗi.

## 6.2. Những hạn chế của hệ thống

Các hạn chế chính của hệ thống đến từ phạm vi đồ án và đặc thù tích hợp AI. Hệ thống chưa có mobile app native, chưa có cloud storage, chưa có CI/CD, chưa có automated tests toàn diện và chưa có monitoring production. Trang quản trị hiện chỉ cung cấp kiểm tra sẵn sàng cơ bản tại thời điểm gọi, chưa thay thế logging, metric, cảnh báo hoặc theo dõi lịch sử dịch vụ. Phần thử đồ ảo phụ thuộc provider bên ngoài nên không thể đảm bảo mọi ảnh đầu vào đều cho kết quả tốt. Phần phân tích ảnh cũng phụ thuộc chất lượng ảnh và khả năng của mô hình AI.

Về dữ liệu, metadata vẫn cần người dùng kiểm tra và chỉnh sửa. Nếu metadata sai, recommendation và cleanup có thể đưa ra gợi ý chưa chính xác. Vì vậy, trong thực tế, hệ thống nên có thêm cơ chế kiểm tra dữ liệu bất thường, chuẩn hóa taxonomy và gợi ý sửa metadata khi phát hiện item có thông tin thiếu hoặc mâu thuẫn.

## 6.3. Hướng phát triển

Trong tương lai, hệ thống có thể được phát triển theo nhiều hướng. Hướng thứ nhất là hoàn thiện hạ tầng production: lưu ảnh bằng cloud storage, cấu hình HTTPS, domain, logging, monitoring, backup database và quản lý secret an toàn. Hướng thứ hai là bổ sung test tự động cho backend controller/service và frontend page/component để giảm lỗi khi mở rộng. Hướng thứ ba là làm giàu cá nhân hóa bằng phản hồi có ngữ cảnh, dữ liệu mặc thực tế và cơ chế giải thích lý do điều chỉnh điểm; đồng thời cải thiện AI bằng cách fine-tune prompt, chuẩn hóa schema response, cache kết quả, đánh giá độ tin cậy metadata và phát hiện ảnh không phù hợp trước khi phân tích.

Hướng thứ tư là phát triển mobile app hoặc PWA để người dùng chụp ảnh quần áo trực tiếp từ điện thoại. Hướng thứ năm là nâng cấp recommendation theo học thói quen cá nhân từ WearLog, rating và outfit đã lưu. Hướng thứ sáu là mở rộng virtual try-on với kiểm tra pose/crop, phân loại ảnh đầu vào và hướng dẫn người dùng chụp ảnh đúng. Hướng thứ bảy là đồng bộ taxonomy admin với toàn bộ dropdown frontend để dữ liệu nhất quán hơn.

Ngoài ra, hệ thống có thể mở rộng sang gợi ý mua sắm thực tế nếu kết nối với dữ liệu sản phẩm bên ngoài. Khi đó wishlist không chỉ là danh sách cần mua mà có thể trở thành bộ lọc sản phẩm theo khoảng trống tủ đồ, màu sắc, ngân sách và phong cách cá nhân. Đây là hướng phát triển có giá trị thực tiễn cao nhưng cần xử lý thêm các vấn đề về nguồn dữ liệu, giá cả, affiliate, quyền riêng tư và độ tin cậy.

## 6.4. Kết luận chung

Đề tài "Xây dựng hệ thống quản lý tủ trang phục thông minh" đã hoàn thành mục tiêu xây dựng một ứng dụng web có khả năng quản lý, phân tích và gợi ý dựa trên dữ liệu tủ đồ cá nhân. Hệ thống được hiện thực bằng React, Node.js, Express.js và MongoDB, có tích hợp AI và các dịch vụ hỗ trợ như weather, mail, Google login và try-on provider. Mặc dù vẫn còn những giới hạn cần cải thiện, project đã đạt được phạm vi chức năng phong phú và có tính ứng dụng rõ ràng.

Qua quá trình thực hiện đồ án, em đã củng cố kiến thức về phát triển web full-stack, thiết kế API, mô hình hóa dữ liệu, xác thực, upload file, tích hợp dịch vụ bên ngoài, xây dựng giao diện người dùng và tư duy thiết kế hệ thống. Đây là nền tảng quan trọng để tiếp tục phát triển sản phẩm hoặc áp dụng vào các bài toán phần mềm thực tế khác.

\newpage

# TÀI LIỆU THAM KHẢO

[1] Node.js Documentation, https://nodejs.org/docs/

[2] Express.js Documentation, https://expressjs.com/

[3] MongoDB Documentation, https://www.mongodb.com/docs/

[4] Mongoose Documentation, https://mongoosejs.com/docs/

[5] React Documentation, https://react.dev/

[6] Vite Documentation, https://vite.dev/

[7] React Router Documentation, https://reactrouter.com/

[8] Axios Documentation, https://axios-http.com/

[9] JSON Web Token Introduction, https://jwt.io/introduction

[10] Tailwind CSS Documentation, https://tailwindcss.com/docs

[11] Groq API Documentation, https://console.groq.com/docs

[12] Google Identity Documentation, https://developers.google.com/identity

[13] Nodemailer Documentation, https://nodemailer.com/about/

[14] PlantUML Documentation, https://plantuml.com/

[15] Pandoc User's Guide, https://pandoc.org/MANUAL.html

\newpage

# PHỤ LỤC A. DANH SÁCH FILE CHÍNH TRONG PROJECT

Phụ lục này liệt kê các file chính đã được dùng để đối chiếu khi viết báo cáo. Danh sách không nhằm thay thế mã nguồn mà giúp người đọc định vị nhanh các phần hiện thực quan trọng.

| Nhóm | File |
| --- | --- |
| Backend entry | `backend/server.js` |
| Database config | `backend/src/config/db.js` |
| Auth | `backend/src/routes/auth.routes.js`, `backend/src/controllers/auth.controller.js`, `backend/src/middlewares/authMiddleware.js`, `backend/src/models/User.js` |
| Upload | `backend/src/routes/upload.routes.js`, `backend/src/controllers/upload.controller.js`, `backend/src/models/WardrobeItem.js` |
| Wardrobe | `backend/src/routes/wardrobe.routes.js`, `backend/src/controllers/wardrobe.controller.js` |
| Recommendation | `backend/src/routes/recommendation.routes.js`, `backend/src/controllers/recommendation.controller.js`, `backend/src/controllers/outfitPlan.controller.js`, `backend/src/models/Outfit.js`, `backend/src/models/OutfitPlan.js` |
| Profile | `backend/src/routes/profile.routes.js`, `backend/src/controllers/profile.controller.js`, `backend/src/models/StyleProfile.js`, `backend/src/models/BodyProfile.js` |
| Wear log | `backend/src/routes/wearlog.routes.js`, `backend/src/controllers/wearlog.controller.js`, `backend/src/models/WearLog.js` |
| Wishlist | `backend/src/routes/wishlist.routes.js`, `backend/src/controllers/wishlist.controller.js`, `backend/src/models/WishlistItem.js` |
| Lookbook | `backend/src/routes/lookbook.routes.js`, `backend/src/controllers/lookbook.controller.js`, `backend/src/models/LookbookCollection.js` |
| Cleanup | `backend/src/routes/cleanup.routes.js`, `backend/src/controllers/cleanup.controller.js` |
| Try-on | `backend/src/routes/tryon.routes.js`, `backend/src/controllers/tryon.controller.js`, `backend/src/services/tryOnProvider.js`, `backend/src/models/TryOnSession.js` |
| Services | `backend/src/services/groqClient.js`, `backend/src/services/weatherClient.js`, `backend/src/services/mail.service.js`, `backend/src/services/fengShui.service.js`, `backend/src/services/colorTheory.js` |
| Admin | `backend/src/routes/admin.routes.js`, `backend/src/controllers/admin.controller.js`, `backend/src/models/Taxonomy.js`, `backend/src/models/AuditLog.js` |
| Frontend entry | `frontend/src/App.jsx`, `frontend/src/main.jsx` |
| Frontend context | `frontend/src/context/AuthContext.jsx`, `frontend/src/context/WeatherContext.jsx`, `frontend/src/i18n/I18nContext.jsx` |
| Frontend pages | `frontend/src/pages/Login.jsx`, `frontend/src/pages/Dashboard.jsx`, `frontend/src/pages/Wardrobe.jsx`, `frontend/src/pages/AddItem.jsx`, `frontend/src/pages/Recommendation.jsx`, `frontend/src/pages/Wishlist.jsx`, `frontend/src/pages/WardrobeCleanup.jsx`, `frontend/src/pages/VirtualTryOn.jsx` |
| Feature docs | `docs/features` |
| Final report | `docs/final_report/bao-cao-do-an-tot-nghiep.md`, `docs/final_report/so-do-plantuml.md` |

\newpage

# PHỤ LỤC B. GỢI Ý XUẤT DOCX BẰNG PANDOC

Để xuất báo cáo chính sang DOCX, dùng lệnh:

```bash
pandoc docs/final_report/bao-cao-do-an-tot-nghiep.md -o docs/final_report/bao-cao-do-an-tot-nghiep.docx --toc --number-sections
```

File sơ đồ PlantUML nằm tại:

```bash
docs/final_report/so-do-plantuml.md
```

Quy trình hoàn thiện bản DOCX được đề xuất như sau. Trước hết, xuất file Markdown chính sang DOCX bằng Pandoc. Sau đó, mở file `so-do-plantuml.md`, render từng sơ đồ thành ảnh bằng PlantUML hoặc công cụ hỗ trợ. Cuối cùng, chèn ảnh vào các vị trí tương ứng trong báo cáo, cập nhật danh mục hình và cập nhật mục lục trong Microsoft Word.
