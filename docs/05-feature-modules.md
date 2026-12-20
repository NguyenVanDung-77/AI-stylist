# 05. Tài liệu chức năng

Tài liệu này mô tả toàn bộ các module chức năng đang có trong hệ thống AI Stylist. Nội dung được viết theo trạng thái hiện tại của project: backend Node.js/Express, frontend React/Vite, dữ liệu MongoDB và các tích hợp AI/thời tiết/email đang được cấu hình qua biến môi trường.

Mục tiêu của file này là giúp người đọc hiểu từng chức năng dùng để làm gì, luồng xử lý chính ra sao, dữ liệu nào liên quan và chức năng đó đóng vai trò gì trong sản phẩm.

---

## 1. Xác thực, tài khoản và hồ sơ người dùng

### 1.1. Đăng ký

Người dùng có thể tạo tài khoản bằng email, mật khẩu và thông tin cơ bản. Backend lưu email dạng chữ thường, hash mật khẩu bằng `bcrypt` trước khi lưu vào MongoDB.

Route chính:

- `POST /api/auth/register`

Dữ liệu liên quan:

- `User`

Ý nghĩa:

- Tạo tài khoản cá nhân để mỗi người có tủ đồ, outfit, lịch mặc, wishlist, lookbook và kế hoạch riêng.
- Hệ thống không yêu cầu email phải được xác minh ngay khi đăng ký. Vì vậy người dùng vẫn có thể đăng ký bằng email không tồn tại, nhưng khi quên mật khẩu thì email đó sẽ không nhận được mã khôi phục.

### 1.2. Đăng nhập

Người dùng đăng nhập bằng email và mật khẩu. Nếu đúng thông tin, backend trả về JWT để frontend lưu và dùng trong các request tiếp theo.

Route chính:

- `POST /api/auth/login`
- `GET /api/auth/me`

Dữ liệu liên quan:

- `User`

Các điểm kiểm soát:

- Tài khoản bị khóa không được đăng nhập.
- `lastLoginAt` được cập nhật sau khi đăng nhập thành công.
- Rate limiting được áp dụng để hạn chế spam đăng nhập trong thời gian ngắn.

### 1.3. Onboarding

Sau khi đăng ký, người dùng có thể khai báo thông tin ban đầu như giới tính, năm sinh, ngôn ngữ, phong cách hoặc trạng thái hoàn tất onboarding.

Route chính:

- `POST /api/auth/onboarding`

Dữ liệu liên quan:

- `User`
- `StyleProfile`
- `BodyProfile`

Ý nghĩa:

- Tạo nền cho các chức năng gợi ý outfit, phong thủy, vóc dáng và insight cá nhân.
- Giúp gợi ý không chỉ dựa vào tủ đồ mà còn dựa vào gu mặc và thông tin cá nhân.

### 1.4. Hồ sơ cá nhân

Trang hồ sơ cho phép người dùng chỉnh thông tin cá nhân, phong cách yêu thích, màu yêu thích, vóc dáng, fit mong muốn và ghi chú thoải mái.

Route chính:

- `GET /api/profile`
- `PUT /api/profile/style`
- `PUT /api/profile/body`
- `PUT /api/auth/profile`
- `PUT /api/auth/change-password`

Dữ liệu liên quan:

- `User`
- `StyleProfile`
- `BodyProfile`

Ý nghĩa:

- Cung cấp thông tin để rule engine và AI giải thích outfit sát hơn.
- Ví dụ: nếu người dùng thích phong cách tối giản và fit rộng thoải mái, hệ thống sẽ ưu tiên item có style/fit phù hợp hơn.

### 1.5. Quên mật khẩu

Luồng quên mật khẩu sử dụng OTP gửi qua email. Backend tạo mã, hash/lưu token khôi phục và đặt thời gian hết hạn.

Route chính:

- `POST /api/auth/forgot-password`
- `POST /api/auth/reset-password`

Dữ liệu liên quan:

- `User.resetPasswordToken`
- `User.resetPasswordExpires`

Tích hợp liên quan:

- `mail.service.js`
- SMTP qua biến môi trường, khuyến nghị dùng Brevo vì dễ cấu hình và có hạn mức miễn phí.

Lưu ý bảo mật:

- OTP không được hiển thị ra frontend.
- Nếu email không tồn tại thật, người dùng không thể nhận mã để khôi phục.

---

## 2. Upload và phân tích quần áo

### 2.1. Upload một hoặc nhiều ảnh

Người dùng có thể thêm đồ vào tủ bằng ảnh. Hiện tại frontend hỗ trợ luồng batch tối đa 3 ảnh mỗi lượt. Người dùng chọn ảnh, đợi AI phân tích metadata, sau đó chỉnh lại các dropdown trước khi lưu.

Route chính:

- `POST /api/upload/analyze`
- `POST /api/upload`

Dữ liệu liên quan:

- `WardrobeItem`

File frontend liên quan:

- `AddItem.jsx`
- `UploadBox.jsx`

Luồng xử lý:

1. Người dùng chọn tối đa 3 ảnh.
2. Frontend gửi ảnh lên backend.
3. Backend lưu file trong thư mục upload.
4. Nếu có cấu hình Groq, backend dùng AI để phân tích ảnh.
5. Kết quả AI được chuẩn hóa về metadata nội bộ.
6. Người dùng chỉnh lại metadata nếu AI nhận sai.
7. Khi bấm lưu, item mới được tạo trong tủ đồ.

Metadata chính:

- Loại đồ
- Phong cách
- Dịp mặc
- Nhóm màu
- Mùa
- Form
- Độ dài
- Họa tiết
- Chất liệu
- Màu chính
- Độ ấm

Ý nghĩa:

- Đây là module đầu vào quan trọng nhất của hệ thống.
- Metadata càng tốt thì outfit recommendation, packing list, cleanup, report và insight càng chính xác.

---

## 3. Quản lý tủ đồ

### 3.1. Danh sách tủ đồ

Trang tủ đồ hiển thị toàn bộ item của user, hỗ trợ tìm kiếm, lọc và phân trang.

Route chính:

- `GET /api/wardrobe`

Dữ liệu liên quan:

- `WardrobeItem`

Chức năng chính:

- Xem danh sách item.
- Tìm theo tên, category, style.
- Lọc theo category, style, occasion, color family.
- Lọc món yêu thích.
- Phân trang để tránh danh sách quá dài.

### 3.2. Sửa và xóa item

Người dùng có thể cập nhật metadata hoặc xóa item.

Route chính:

- `PUT /api/wardrobe/:id`
- `DELETE /api/wardrobe/:id`

Ý nghĩa:

- Cho phép sửa sai khi AI phân tích chưa đúng.
- Cho phép dọn dữ liệu không còn dùng.

### 3.3. Đánh dấu yêu thích

Người dùng có thể đánh dấu item là yêu thích.

Route chính:

- `PUT /api/wardrobe/:id/favorite`

Ý nghĩa:

- Item yêu thích có thể được ưu tiên trong gợi ý.
- Dọn tủ có thể cân nhắc giữ lại món yêu thích khi phát hiện nhóm trùng.

### 3.4. Thống kê và báo cáo tủ đồ

Backend có các endpoint để thống kê cấu trúc tủ đồ, độ sẵn sàng, màu sắc, category, style và nhóm trùng.

Route chính:

- `GET /api/wardrobe/analytics`
- `GET /api/wardrobe/report`

Dữ liệu liên quan:

- `WardrobeItem`
- `WearLog`
- `StyleProfile`

Ý nghĩa:

- Cung cấp dữ liệu cho dashboard.
- Cung cấp dữ liệu cho trang báo cáo tủ đồ tổng thể.

---

## 4. Stylist AI và gợi ý outfit

### 4.1. Gợi ý theo dịp mặc

Người dùng chọn hoặc nhập ngữ cảnh mặc đồ. Hệ thống sẽ chọn outfit từ tủ đồ dựa trên rule engine, thời tiết, độ phù hợp dịp, màu sắc, lịch sử mặc và phong thủy nếu bật.

Route chính:

- `POST /api/recommendation/generate`

Dữ liệu liên quan:

- `WardrobeItem`
- `User`
- `StyleProfile`
- `BodyProfile`
- `WearLog`
- `Outfit`

Luồng xử lý:

1. Frontend gửi dịp mặc hoặc mô tả tùy chỉnh.
2. Backend phân loại ngữ cảnh: hằng ngày, công sở, đi chơi, hẹn hò, tiệc tùng, thể thao, đi biển hoặc custom.
3. Rule engine chấm điểm các tổ hợp outfit.
4. Weather service cung cấp điều kiện thời tiết hiện tại.
5. Feng shui service có thể cộng điểm màu hợp mệnh nếu người dùng bật.
6. Groq có thể được dùng để viết phần giải thích tự nhiên.
7. Feedback, rating lịch mặc, item yêu thích và StyleProfile có thể điều chỉnh score ở biên độ giới hạn; rule dịp/thời tiết vẫn là ràng buộc nền.
8. Backend trả về outfit đề xuất, điểm, lý do và profile cá nhân hóa tóm tắt.

### 4.2. Rule engine cho phối đồ

Rule engine là lớp logic cứng nằm ở backend để giảm phụ thuộc vào AI. AI có thể giải thích hay hơn, nhưng outfit không được chọn hoàn toàn theo cảm tính của AI.

Một số rule đang áp dụng:

- Trời nóng tránh item quá ấm hoặc áo khoác dày.
- Đi biển ưu tiên quần short, đồ nhẹ, thoáng.
- Thể thao ưu tiên đồ mát, form thoải mái, chất liệu phù hợp vận động.
- Công sở tránh outfit quá nổi bật hoặc quá casual.
- Hẹn hò ưu tiên màu hài hòa, form gọn.
- Mưa hạn chế giày hoặc item sáng màu dễ bẩn.
- Nếu tủ đồ quá ít item phù hợp, hệ thống nên giải thích rằng tủ đồ chưa đủ thay vì cố gợi ý sai ngữ cảnh.

### 4.3. Chi tiết ngữ cảnh

Ngoài các chip nhanh, người dùng có thể nhập mô tả cụ thể như:

- Đi đá bóng
- Đi chạy bộ
- Tiệc công ty
- Đi nhậu với bạn bè
- Đi phỏng vấn
- Đi biển 3 ngày

Ý nghĩa:

- Giúp backend suy luận ngữ cảnh sát hơn.
- Giúp AI giải thích đúng hoàn cảnh hơn.
- Tránh trường hợp cùng một outfit được gợi ý cho nhiều dịp quá khác nhau.

### 4.4. Lưu outfit

Sau khi gợi ý, người dùng có thể lưu outfit.

Route chính:

- `POST /api/recommendation/save`

Dữ liệu liên quan:

- `Outfit`

Ý nghĩa:

- Outfit đã lưu có thể xuất hiện trong outfit history, lookbook, wear history và kế hoạch outfit.

### 4.5. Cá nhân hóa từ phản hồi

Trang Outfit cho phép phản hồi `Hợp gu`, `Chưa hợp` hoặc đánh giá 1–5 sao qua `POST /api/recommendation/feedback`. Backend chỉ nhận item thuộc user hiện tại, lưu `RecommendationFeedback`, đồng thời tổng hợp tối đa 160 feedback và 160 WearLog có rating cùng StyleProfile/item yêu thích.

Kết quả là affinity scoring cho style, màu, fit, category, mùa và dịp. Điều chỉnh cuối cùng nằm trong khoảng -18 đến 18 điểm, vì vậy không thể vượt qua rule cứng về thời tiết hoặc dịp. Sau hai bằng chứng trở lên, giao diện hiển thị trạng thái cá nhân hóa đang hoạt động và badge gu cá nhân.

### 4.5. Mặc hôm nay

Outfit đã gợi ý hoặc đã lưu có thể được đánh dấu là đã mặc.

Route liên quan:

- `PUT /api/recommendation/history/:id/worn`
- `POST /api/wear-logs`

Ý nghĩa:

- Liên kết trực tiếp giữa recommendation và wear history.
- Sau này dọn tủ và insight có thể biết món nào mặc nhiều, món nào lâu chưa mặc.

---

## 5. Lịch sử outfit

Trang lịch sử outfit hiển thị các outfit đã lưu hoặc đã tạo trước đó.

Route chính:

- `GET /api/recommendation/history`
- `PUT /api/recommendation/history/:id/favorite`
- `DELETE /api/recommendation/history/:id`

Dữ liệu liên quan:

- `Outfit`

Ý nghĩa:

- Người dùng có thể xem lại các outfit từng được gợi ý.
- Có thể đánh dấu yêu thích hoặc xóa.
- Dữ liệu này là nguồn để thêm vào lookbook và lịch sử mặc.

---

## 6. Lịch mặc đồ

### 6.1. Mục đích

Lịch mặc đồ dùng để ghi lại hôm nay hoặc một ngày cụ thể người dùng đã mặc outfit/item nào. Đây là tính năng thực tế vì thời trang cá nhân không chỉ là “có gì trong tủ”, mà còn là “mình đã dùng gì gần đây”.

Route chính:

- `GET /api/wear-logs`
- `GET /api/wear-logs/stats`
- `POST /api/wear-logs`
- `DELETE /api/wear-logs/:id`

Dữ liệu liên quan:

- `WearLog`
- `WardrobeItem.last_worn_date`

Luồng sử dụng:

1. Người dùng chọn ngày mặc.
2. Chọn dịp mặc.
3. Chọn các item hoặc outfit đã mặc.
4. Ghi rating/ghi chú nếu muốn.
5. Hệ thống lưu wear log và cập nhật `last_worn_date` của item.

Ý nghĩa:

- Biết món nào mặc nhiều.
- Biết món nào lâu chưa mặc.
- Hỗ trợ dọn tủ thông minh hơn.
- Hỗ trợ recommendation tránh lặp lại outfit quá gần.
- Hỗ trợ insight cá nhân.

---

## 7. Wishlist / Danh sách cần mua

### 7.1. Mục đích

Wishlist lưu các món còn thiếu hoặc nên mua thêm để tủ đồ dễ phối hơn. Đây không phải giỏ hàng thương mại điện tử, mà là danh sách định hướng mua sắm cá nhân.

Route chính:

- `GET /api/wishlist`
- `GET /api/wishlist/suggestions`
- `POST /api/wishlist`
- `POST /api/wishlist/suggestions/import`
- `PUT /api/wishlist/:id`
- `DELETE /api/wishlist/:id`

Dữ liệu liên quan:

- `WishlistItem`
- `WardrobeItem`

Nguồn tạo wishlist:

- Người dùng thêm thủ công.
- Hệ thống phát hiện khoảng trống trong tủ đồ.
- Gợi ý từ dọn tủ.
- Gợi ý từ báo cáo hoặc insight.

Ví dụ gợi ý:

- Thiếu giày trung tính.
- Nên có áo polo trắng.
- Nên bổ sung quần tây đen.
- Nên có áo khoác nhẹ cho ngày mưa/lạnh.

Ý nghĩa:

- Biến phân tích tủ đồ thành kế hoạch mua sắm rõ ràng.
- Tránh mua trùng món đã có.
- Ưu tiên món dễ phối với tủ hiện tại.

Ghi chú UX:

- Nếu mục tiêu chỉ là “AI gợi ý cần mua gì”, form thêm thủ công có thể được thu gọn hoặc chuyển thành chức năng phụ.
- Tuy nhiên backend vẫn hỗ trợ tạo thủ công để người dùng lưu món họ tự nghĩ ra.

---

## 8. Tủ đồ theo mùa

Mỗi item có trường `season`, ví dụ:

- Hè
- Mưa
- Lạnh
- Bốn mùa

Dữ liệu liên quan:

- `WardrobeItem.season`
- `Taxonomy` type `season`

Các chức năng sử dụng season:

- Recommendation: ưu tiên item đúng mùa/thời tiết.
- Packing list: chọn đồ phù hợp điểm đến và dự báo.
- Cleanup/report: phát hiện tủ thiếu đồ theo mùa.
- Insight: nhận xét người dùng có quá nhiều/thiếu item cho mùa cụ thể.

Ý nghĩa:

- Tính năng nhẹ nhưng làm hệ thống thông minh hơn rõ.
- Không cần AI nặng, chỉ cần metadata tốt và rule phù hợp.

---

## 9. Lookbook / Bộ sưu tập outfit

### 9.1. Mục đích

Lookbook cho phép người dùng lưu các outfit đẹp thành album theo bối cảnh như đi học, đi làm, đi chơi, hẹn hò, du lịch.

Route chính:

- `GET /api/lookbook`
- `POST /api/lookbook`
- `PUT /api/lookbook/:id`
- `POST /api/lookbook/:id/outfits`
- `DELETE /api/lookbook/:id/outfits/:outfitId`
- `DELETE /api/lookbook/:id`

Dữ liệu liên quan:

- `LookbookCollection`
- `Outfit`

### 9.2. Album mặc định

Hệ thống có thể tạo hoặc hiển thị các album mặc định như:

- Đi học
- Đi làm
- Đi chơi
- Hẹn hò
- Du lịch

Ý nghĩa:

- Demo có cảm giác như một album thời trang cá nhân.
- Dễ giải thích trong đồ án vì đây là chức năng quản lý outfit ở mức cao hơn item.

### 9.3. Logic thêm outfit

Khi thêm outfit vào album, backend cần đảm bảo outfit được thêm đúng album được chọn. Nếu người dùng đang mở album “Đi học” thì outfit chỉ được thêm vào album đó, không được tự nhảy sang album khác.

Điểm cần đúng:

- Album card chỉ hiển thị 1-2 ảnh đại diện để không vỡ giao diện.
- Khi bấm album, phần chi tiết mới hiển thị toàn bộ outfit thuộc album đó.
- Outfit trong album phải đúng `outfitIds` của collection đang xem.

---

## 10. Báo cáo tủ đồ tổng thể

### 10.1. Mục đích

Báo cáo tủ đồ tổng thể chấm điểm tủ đồ ở nhiều khía cạnh thay vì chỉ đếm số lượng món.

Route chính:

- `GET /api/wardrobe/report`

Dữ liệu liên quan:

- `WardrobeItem`
- `WearLog`
- `StyleProfile`

Các điểm chính:

- Độ đa dạng màu.
- Độ cân bằng áo/quần/giày.
- Độ phù hợp phong cách cá nhân.
- Độ sẵn sàng theo thời tiết.
- Độ trùng lặp.

Nội dung báo cáo:

- Tổng điểm.
- Các nhóm item nhiều nhất.
- Màu chủ đạo.
- Nhóm trùng cần xem lại.
- Gợi ý cải thiện.

Ý nghĩa:

- Làm app có chiều sâu phân tích.
- Dễ trình bày trong báo cáo đồ án như một module “wardrobe intelligence”.

---

## 11. Insight cá nhân

### 11.1. Mục đích

Insight là trang phân tích hành vi và xu hướng cá nhân của người dùng.

Route chính:

- `GET /api/insights`

Dữ liệu liên quan:

- `WardrobeItem`
- `WearLog`
- `WishlistItem`
- `StyleProfile`

Ví dụ insight:

- Bạn mặc màu trung tính nhiều nhất.
- Bạn thiếu giày.
- Bạn hay dùng phong cách tối giản.
- Một phần tủ đồ chưa từng được dùng.
- Tuần này nên thử outfit sáng màu hơn.

Ý nghĩa:

- Chuyển dữ liệu thành lời khuyên dễ hiểu.
- Tăng cảm giác app có khả năng phân tích cá nhân.

---

## 12. Kế hoạch outfit

### 12.1. Mục đích

Kế hoạch outfit cho phép người dùng lên lịch mặc đồ trong tương lai. Hệ thống dùng dự báo thời tiết cho thời điểm đó để chọn outfit phù hợp.

Route chính:

- `GET /api/recommendation/plans`
- `POST /api/recommendation/plans`
- `POST /api/recommendation/plans/:id/refresh`
- `DELETE /api/recommendation/plans/:id`

Dữ liệu liên quan:

- `OutfitPlan`
- `WardrobeItem`

Luồng xử lý:

1. Người dùng nhập tên kế hoạch.
2. Chọn ngày giờ mặc trong tương lai.
3. Nhập dịp hoặc chọn chip nhanh.
4. Backend lấy dự báo thời tiết gần ngày đó.
5. Hệ thống tạo outfit snapshot.
6. Frontend hiển thị countdown.
7. Nếu mở lại sau hơn 1 giờ, kế hoạch có thể được refresh thời tiết.

### 12.2. Google Calendar

Tích hợp Google Calendar hiện tại là dạng deep link, không gọi API.

Ý nghĩa:

- Web không cần quản lý thông báo.
- Người dùng bấm nút Google Calendar để mở trang tạo sự kiện.
- Dữ liệu như tên sự kiện, thời gian, mô tả outfit được đẩy qua URL để người dùng tự lưu.

---

## 13. Packing List / Kế hoạch xếp hành lý

### 13.1. Mục đích

Packing List giúp người dùng chuẩn bị vali cho chuyến đi bằng cách nhập số ngày đi, điểm đến, ngày bắt đầu và kiểu chuyến đi. Hệ thống chọn outfit theo từng ngày, hạn chế lặp item không cần thiết và thêm checklist vật dụng.

Route chính:

- `POST /api/packing/generate`

Dữ liệu liên quan:

- `WardrobeItem`
- Weather forecast

Luồng xử lý:

1. Người dùng chọn điểm đến có sẵn hoặc nhập điểm đến khác.
2. Nếu nhập điểm đến khác, dropdown điểm đến nên được vô hiệu để tránh mâu thuẫn.
3. Chọn ngày bắt đầu và số ngày.
4. Chọn kiểu chuyến đi: du lịch phố, đi biển, công tác, nghỉ dưỡng, nơi mát/lạnh.
5. Backend lấy dự báo thời tiết theo ngày nếu có.
6. Hệ thống chọn outfit theo từng ngày.
7. Tạo checklist vali theo nhóm: áo, quần/váy, áo khoác/lớp ngoài, giày, vật dụng thêm.

Ý nghĩa:

- Rất thực tế cho người dùng đi du lịch.
- Tận dụng dữ liệu tủ đồ, mùa, thời tiết và rule engine.

---

## 14. Chấm điểm phối màu

### 14.1. Mục đích

Chức năng chấm điểm phối màu cho phép người dùng chọn 2 item trong tủ để xem độ hài hòa màu sắc.

Route chính:

- `POST /api/color/harmony`

Dữ liệu liên quan:

- `WardrobeItem`
- `colorTheory`

Luồng sử dụng:

1. Người dùng chọn item thứ nhất.
2. Người dùng chọn item thứ hai.
3. Backend phân tích hai màu chính/nhóm màu.
4. Trả về điểm và lời khuyên phối màu.

Ý nghĩa:

- Chức năng nhẹ, không cần AI nặng.
- Dễ demo vì kết quả trực quan.

---

## 15. Dọn tủ đồ thông minh

### 15.1. Mục đích

Dọn tủ giúp người dùng xem nhóm item trùng, item lệch hồ sơ, khoảng trống trong tủ và đề xuất xóa hoặc giữ lại.

Route chính:

- `GET /api/cleanup`
- `POST /api/cleanup/ai-scan`
- `DELETE /api/cleanup/items/bulk`

Dữ liệu liên quan:

- `WardrobeItem`
- `WishlistItem`
- `User`
- `StyleProfile`

Luồng xử lý:

1. Backend quét rule nhanh.
2. Với ảnh local, backend tạo/bù dHash và chỉ đối chiếu cặp cùng loại, độ dài, vai trò mùa để tìm ảnh gần trùng.
3. Có thể gọi Groq để phân tích sâu hơn nếu có key.
4. Kết quả chia thành nhóm: đồ tương tự, ảnh gần trùng, khoảng trống, đồ không phù hợp, món nên xem lại.
5. Người dùng chọn item cần xóa.
6. Backend xóa hàng loạt nếu người dùng xác nhận.

Ý nghĩa:

- Kết nối trực tiếp với wishlist và wear history.
- Giúp tủ đồ gọn và giảm mua trùng.

---

## 16. Thử đồ AI

### 16.1. Mục đích

Thử đồ AI là chức năng cho phép người dùng upload ảnh người và chọn item trong tủ để thử trên ảnh.

Route chính:

- `GET /api/try-on`
- `POST /api/try-on`

Dữ liệu liên quan:

- `TryOnSession`
- `WardrobeItem`

Provider liên quan:

- Mirrago
- LightX
- Gemini Image
- Hugging Face IDM-VTON
- Hugging Face CatVTON
- Replicate
- FAL
- Mock/demo fallback

### 16.2. Logic chọn item

Hệ thống hỗ trợ tối đa một món phần trên và một món phần dưới cho một lượt outfit.

Nguyên tắc:

- Người dùng có thể chọn áo trước hoặc quần trước.
- Backend/frontend phải tự phân loại item theo category.
- Khi gọi AI theo chuỗi, món phần trên luôn xử lý trước, quần xử lý sau.
- Không phụ thuộc vào thứ tự click của người dùng.

### 16.3. Fallback

Vì provider miễn phí hoặc trial có thể lỗi, hết quota hoặc chậm, hệ thống có fallback demo/mock.

Ý nghĩa:

- Không làm sập luồng demo.
- Vẫn ghi nhận session để test UI.
- Cho thấy project có thiết kế adapter/provider thực tế.

---

## 17. Admin Dashboard

### 17.1. Mục đích

Admin Dashboard giúp quản trị hệ thống, xem thống kê tổng quan, quản lý user và taxonomy.

Route chính:

- `GET /api/admin/dashboard`
- `GET /api/admin/service-status`
- `GET /api/admin/users`
- `PUT /api/admin/users/:id/status`
- `PUT /api/admin/users/:id/role`
- `PUT /api/admin/users/:id/password`
- `GET /api/admin/audit-logs`
- `GET /api/admin/taxonomies`
- `POST /api/admin/taxonomies`
- `PUT /api/admin/taxonomies/:id`

Dữ liệu liên quan:

- `User`
- `WardrobeItem`
- `Outfit`
- `WearLog`
- `WishlistItem`
- `TryOnSession`
- `Taxonomy`
- `AuditLog`

Thống kê chính:

- Tổng user.
- User đang hoạt động.
- User bị khóa.
- Số admin.
- Số món đã upload.
- Số lượt AI phân tích.
- Số outfit đã tạo.
- Số lịch mặc.
- Số wishlist.
- Số lỗi AI/provider.
- Top category/style/occasion.
- Provider thử đồ được dùng.
- Tình trạng Backend, MongoDB, Groq, LightX, OpenWeather và SMTP. Groq kiểm tra model/key an toàn; các provider khác chỉ kiểm tra runtime hoặc cấu hình phù hợp.

Quyền admin:

- Super admin cố định không bị khóa, không bị hạ xuống user.
- Admin có thể khóa user khác.
- Admin có thể đổi mật khẩu hỗ trợ user.
- Admin có thể nâng/hạ role user thường nếu được phép.

---

## 18. Taxonomy / Danh mục metadata

### 18.1. Mục đích

Taxonomy là bảng danh mục dùng cho metadata, filter và rule engine.

Dữ liệu liên quan:

- `Taxonomy`

Các nhóm taxonomy:

- Loại đồ
- Phong cách
- Dịp mặc
- Nhóm màu
- Mùa
- Form dáng
- Họa tiết

Ý nghĩa:

- Giảm hard-code text trong code.
- Giúp admin quản lý danh mục.
- Giúp frontend hiển thị dropdown/chip thống nhất.
- Giúp rule engine dùng mã ổn định thay vì phụ thuộc vào text hiển thị.

---

## 19. Quan hệ giữa các module

Các module không hoạt động rời rạc mà liên kết thành một hệ sinh thái:

- Upload tạo `WardrobeItem`.
- Wardrobe cung cấp dữ liệu cho recommendation, cleanup, packing, report, insight.
- Recommendation tạo `Outfit`.
- Outfit có thể lưu vào history, lookbook, wear history hoặc outfit plan.
- Wear history cập nhật dữ liệu sử dụng item.
- Cleanup dùng dữ liệu wardrobe và wear history để phát hiện món nên xem lại.
- Wishlist nhận gợi ý từ wardrobe gap, cleanup và report.
- Packing dùng wardrobe, weather forecast và rule engine.
- Admin theo dõi dữ liệu toàn hệ thống.

Nhờ quan hệ này, project không chỉ là một trang upload đồ đơn giản mà là hệ thống quản lý phong cách cá nhân có nhiều module liên kết.

