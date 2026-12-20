# 10. Kiểm thử và checklist chất lượng

Tài liệu này mô tả cách kiểm tra project AI Stylist sau khi phát triển hoặc trước khi demo. Hiện tại project chủ yếu kiểm thử bằng build, chạy local và checklist thủ công theo chức năng.

---

## 1. Trạng thái test hiện tại

Backend có script:

```bash
npm test
```

Tuy nhiên script hiện tại chưa có automated test đầy đủ, chỉ là placeholder.

Frontend có thể kiểm tra bằng:

```bash
npm run build
```

Vì vậy checklist thủ công là phần rất quan trọng để đảm bảo demo ổn định.

---

## 2. Checklist chạy hệ thống

### 2.1. Backend

Kiểm tra:

- Backend chạy không lỗi.
- Kết nối MongoDB thành công.
- `/health` trả OK.
- `.env` đủ biến tối thiểu.
- Log không có lỗi lặp liên tục.

### 2.2. Frontend

Kiểm tra:

- Frontend Vite chạy được.
- Không có màn hình trắng.
- Không có lỗi React nghiêm trọng trong console.
- Login page hiển thị tiếng Việt có dấu.
- Sidebar hiển thị đủ menu, không bị che.

### 2.3. Kết nối API

Kiểm tra:

- Đăng nhập thành công.
- `GET /api/auth/me` trả user.
- Các trang cần auth không bị 401 khi đã đăng nhập.
- Logout xóa trạng thái đăng nhập.

---

## 3. Checklist dữ liệu và tiếng Việt

### 3.1. Tiếng Việt có dấu

Kiểm tra toàn repo:

```bash
# Dùng regex kiểm tra các mẫu mojibake/Unicode escape thường gặp trong source và docs.
rg -n "<regex-kiem-tra-encoding>" frontend/src backend docs
```

Nếu thấy text lỗi ở UI, cần sửa về tiếng Việt có dấu.

### 3.2. Metadata hiển thị

Kiểm tra các trang:

- Tủ đồ.
- Outfit.
- Hành lý.
- Lookbook.
- Báo cáo.
- Admin.

Không nên để người dùng thấy các label kỹ thuật như:

- `Tops`
- `Bottoms`
- `Outerwear`
- `Regular`
- `Relaxed`
- `Hen ho`
- `Cong so`

Nếu các giá trị này xuất hiện ở UI, cần map qua label tiếng Việt:

- `Tops` → `Áo`
- `Bottoms` → `Quần`
- `Outerwear` → `Áo khoác`
- `Regular` → `Vừa vặn`
- `Relaxed` → `Rộng thoải mái`
- `Hen ho` → `Hẹn hò`
- `Cong so` → `Công sở`

---

## 4. Checklist xác thực

### 4.1. Đăng ký

Kiểm tra:

- Đăng ký tài khoản mới thành công.
- Email trùng bị báo lỗi.
- Mật khẩu quá ngắn bị từ chối nếu backend có validation.
- Rate limit hoạt động khi spam request.

### 4.2. Đăng nhập

Kiểm tra:

- Email/mật khẩu đúng đăng nhập được.
- Sai mật khẩu bị từ chối.
- Tài khoản bị khóa không đăng nhập được.
- Rate limit hoạt động khi nhập sai nhiều lần.

### 4.3. Quên mật khẩu

Kiểm tra:

- Nhập email thật nhận được OTP.
- OTP sai không reset được.
- OTP hết hạn không reset được.
- Mật khẩu mới đăng nhập được sau khi reset.
- OTP không xuất hiện trong response frontend.

---

## 5. Checklist phân quyền

### 5.1. User thường

User thường không được:

- Vào trang admin.
- Gọi API `/api/admin/*`.
- Khóa user khác.
- Đổi role user khác.
- Quản lý taxonomy.

### 5.2. Admin

Admin được:

- Xem dashboard quản trị.
- Quản lý user.
- Xem thống kê hệ thống.
- Quản lý taxonomy.

### 5.3. Super admin

Kiểm tra:

- Super admin không tự khóa.
- Super admin không bị hạ xuống user.
- UI hiển thị trạng thái cố định.

---

## 6. Checklist upload và tủ đồ

### 6.1. Upload

Kiểm tra:

- Upload 1 ảnh.
- Upload 3 ảnh cùng lúc.
- Không cho vượt quá 3 ảnh mỗi lượt nếu UI đang giới hạn.
- Ảnh preview đúng.
- AI phân tích hoặc fallback/manual hoạt động.
- Người dùng chỉnh metadata được.
- Lưu item thành công.

### 6.2. Tủ đồ

Kiểm tra:

- Item mới xuất hiện trong tủ.
- Lọc category hoạt động.
- Lọc style hoạt động.
- Lọc occasion hoạt động.
- Lọc color hoạt động.
- Tìm kiếm hoạt động.
- Phân trang hoạt động.
- Đánh dấu yêu thích hoạt động.
- Sửa metadata hoạt động.
- Xóa item hoạt động.

---

## 7. Checklist recommendation

Kiểm tra các dịp:

- Hằng ngày.
- Công sở.
- Đi chơi.
- Hẹn hò.
- Tiệc tùng.
- Thể thao.
- Custom text như “đi đá bóng”, “tiệc công ty”, “đi phỏng vấn”.

Kỳ vọng:

- Outfit phù hợp ngữ cảnh.
- Nếu không có item phù hợp, hệ thống nói rõ tủ đồ thiếu gì.
- Trời nóng không ưu tiên áo khoác dày.
- Đi biển ưu tiên đồ mát/short.
- Thể thao ưu tiên đồ vận động.
- Công sở tránh outfit quá nổi bật.
- Lý do gợi ý là tiếng Việt có dấu.
- Điểm số hiển thị hợp lý.
- Bấm `Hợp gu`, `Chưa hợp` và rating 1–5 sao: API trả `201`, feedback thuộc đúng user và giao diện ghi nhận thành công.
- Sau từ hai bằng chứng, tạo lại gợi ý: profile cá nhân hóa active, adjustment nằm trong [-18, 18] và rule thời tiết/dịp vẫn được tôn trọng.
- Lưu outfit được.
- Mặc hôm nay được nếu có nút tương ứng.

---

## 8. Checklist rule engine

Kiểm tra bằng dữ liệu tủ đồ khác nhau:

- Tủ đồ chỉ có đồ casual.
- Tủ đồ có đồ thể thao.
- Tủ đồ có áo khoác dày.
- Tủ đồ có nhiều item sáng màu.
- Tủ đồ thiếu giày.

Kỳ vọng:

- Rule không chọn bừa item sai dịp.
- Rule có penalty cho item sai thời tiết.
- Rule có thông báo khi tủ đồ thiếu.
- AI explanation không mâu thuẫn với outfit.

---

## 9. Checklist thời tiết và theme

Kiểm tra:

- Chọn Quy Nhơn.
- Chọn Đà Nẵng.
- Chọn TP.HCM.
- Chọn Hà Nội.
- Chọn Đà Lạt.

Kỳ vọng:

- Nhiệt độ hiển thị đúng format.
- Mô tả thời tiết có dấu.
- Dropdown đóng khi bấm ngoài.
- Theme đổi theo thời tiết/ngày đêm.
- Nền vàng không quá chói.
- Nền tối đủ tương phản.
- Sidebar đọc được ở mọi theme.

---

## 10. Checklist phong thủy

Kiểm tra:

- User có năm sinh.
- Bật gợi ý phong thủy.
- Chọn ngày mặc.
- Tạo outfit.

Kỳ vọng:

- Hiển thị mệnh/ngày nếu có.
- Màu hợp mệnh được ưu tiên ở mức hợp lý.
- Không chọn item sai dịp chỉ vì hợp phong thủy.
- Lý do giải thích vì sao phong thủy ảnh hưởng đến gợi ý.

---

## 11. Checklist wear history

Kiểm tra:

- Ghi lịch mặc hôm nay.
- Chọn item/outfit.
- Xóa wear log.
- Xem thống kê.

Kỳ vọng:

- `last_worn_date` của item được cập nhật.
- Món mặc nhiều tăng đúng.
- Món lâu chưa mặc hiển thị đúng.
- Recommendation có thể dùng dữ liệu này để tránh lặp.

---

## 12. Checklist wishlist

Kiểm tra:

- Xem gợi ý từ tủ đồ.
- Import gợi ý vào wishlist.
- Thêm thủ công nếu UI còn hỗ trợ.
- Đổi trạng thái đã mua/bỏ qua.
- Xóa item.

Kỳ vọng:

- Gợi ý thiếu món dựa trên tủ đồ thật.
- Không gợi ý quá nhiều món trùng.
- Lý do mua rõ ràng.

---

## 13. Checklist lookbook

Kiểm tra:

- Tạo album.
- Chọn album.
- Thêm outfit vào đúng album đang chọn.
- Album card chỉ hiện ảnh đại diện.
- Chi tiết album chỉ hiện outfit thuộc album đó.
- Xóa outfit khỏi album.

Kỳ vọng:

- Không thêm nhầm outfit công sở vào album đi học nếu user đang thao tác album khác.
- Không hiển thị outfit của album khác trong chi tiết album.
- Nếu album có nhiều outfit, card vẫn gọn.

---

## 14. Checklist outfit plan

Kiểm tra:

- Tạo kế hoạch trong tương lai.
- Chọn dịp.
- Nhập chi tiết.
- Tạo outfit plan.
- Refresh kế hoạch.
- Mở Google Calendar.
- Xóa kế hoạch.

Kỳ vọng:

- Kế hoạch có outfit snapshot.
- Không tạo plan trống nếu có đủ item phù hợp.
- Countdown hiển thị đúng.
- Weather forecast được dùng nếu có.
- Google Calendar mở URL đúng.

---

## 15. Checklist packing list

Kiểm tra:

- Chọn điểm đến có sẵn.
- Nhập điểm đến khác.
- Khi nhập điểm đến khác, dropdown có sẵn bị vô hiệu.
- Chọn số ngày.
- Chọn kiểu chuyến đi.
- Tạo vali.

Kỳ vọng:

- Có outfit theo từng ngày.
- Có checklist vali.
- Item không bị cắt chữ quá khó đọc.
- Không lặp item vô lý.
- Dự báo thời tiết ảnh hưởng đến outfit.

---

## 16. Checklist cleanup

Kiểm tra:

- Quét rule nhanh.
- Quét AI nếu có key.
- Xem nhóm trùng.
- Upload cùng một ảnh hai lần, cùng vai trò: xuất hiện card `Ảnh gần trùng` với evidence dHash và hai item để đối chiếu.
- Thử quần dài/quần short cùng màu hoặc khác vai trò mùa: không tạo cảnh báo ảnh gần trùng chỉ vì màu/hình dáng gần nhau.
- Chọn item cần xóa.
- Xóa hàng loạt.

Kỳ vọng:

- Nhóm trùng hợp lý.
- Khoảng trống tủ đồ hợp lý.
- Không tự xóa nếu user chưa xác nhận.
- Lời giải thích tiếng Việt có dấu.
- Ảnh local cũ thiếu hash được backfill khi quét; ảnh URL ngoài/mất file không làm API lỗi.

---

## 17. Checklist try-on

Kiểm tra:

- Upload ảnh người.
- Chọn áo trước rồi quần.
- Chọn quần trước rồi áo.
- Tạo ảnh thử đồ.

Kỳ vọng:

- Set đang thử luôn hiển thị áo/phần trên trước, quần/phần dưới sau.
- Backend xử lý theo đúng thứ tự category, không theo thứ tự click.
- Nếu provider lỗi, fallback rõ ràng.
- Nếu provider thành công, ảnh kết quả hiển thị bên phải.
- Session được lưu.

---

## 18. Checklist admin dashboard

Kiểm tra:

- Tổng user.
- User active/locked.
- Admin count.
- Món đã upload.
- AI phân tích.
- Outfit đã tạo.
- Lịch mặc.
- Wishlist.
- Lỗi provider.
- Top category/style/occasion.
- Provider try-on.
- Tình trạng dịch vụ.
- Quản lý user.
- Quản lý taxonomy.

Kỳ vọng:

- Số liệu không crash khi collection rỗng.
- Text taxonomy tiếng Việt có dấu.
- Admin không thao tác sai super admin.
- Nút kiểm tra lại tạo timestamp mới; MongoDB ping được khi sẵn sàng; Groq lỗi/model không có hiển thị lý do nhưng không lộ API key.

---

## 19. Checklist trước khi chấm đồ án

Trước buổi demo nên:

- Chạy backend và frontend trước.
- Đăng nhập thử cả user và admin.
- Chuẩn bị tủ đồ đủ item.
- Test tạo outfit.
- Test packing.
- Test lookbook.
- Test admin dashboard.
- Test quên mật khẩu nếu muốn trình bày bảo mật.
- Chụp sẵn ảnh hoặc chuẩn bị fallback cho try-on nếu provider lỗi.
- Kiểm tra không còn text lỗi encoding.
- Kiểm tra theme ngày/đêm đủ tương phản.
