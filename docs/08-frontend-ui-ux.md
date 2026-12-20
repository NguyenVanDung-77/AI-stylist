# 08. Frontend, UI/UX và tổ chức giao diện

Tài liệu này mô tả frontend React/Vite của AI Stylist, cách tổ chức route, context, component, theme thời tiết và các nguyên tắc UI/UX đang được áp dụng.

---

## 1. Công nghệ frontend

Frontend dùng:

- React.
- Vite.
- React Router.
- Axios.
- Lucide React icons.
- CSS thuần trong `src/styles.css`.

Thư mục chính:

```text
frontend/src/
├── App.jsx
├── api.js
├── main.jsx
├── styles.css
├── components/
├── context/
├── i18n/
├── pages/
└── utils/
```

---

## 2. Routing

File định nghĩa route chính:

- `frontend/src/App.jsx`

Các route hiện có:

| Route | Trang | Mục đích |
|---|---|---|
| `/` | Landing | Trang giới thiệu khi chưa đăng nhập |
| `/login` | Login | Đăng nhập, đăng ký, quên mật khẩu |
| `/onboarding` | Onboarding | Khai báo thông tin ban đầu |
| `/profile` | Profile | Hồ sơ cá nhân, phong cách, vóc dáng, bảo mật |
| `/dashboard` | Dashboard | Tổng quan tủ đồ |
| `/wardrobe` | Wardrobe | Danh sách tủ đồ |
| `/add-item` | Add Item | Thêm đồ batch tối đa 3 ảnh |
| `/recommendation` | Recommendation | Stylist AI gợi ý outfit |
| `/outfit-history` | Outfit History | Lịch sử outfit đã tạo/lưu |
| `/outfit-plans` | Outfit Planner | Kế hoạch outfit tương lai |
| `/packing-list` | Packing List | Kế hoạch xếp hành lý |
| `/wear-history` | Wear History | Lịch sử mặc đồ |
| `/wishlist` | Wishlist | Danh sách cần mua |
| `/lookbook` | Lookbook | Bộ sưu tập outfit |
| `/wardrobe-report` | Wardrobe Report | Báo cáo tủ đồ tổng thể |
| `/insights` | Insight | Phân tích cá nhân |
| `/try-on` | Virtual Try On | Thử đồ AI |
| `/color-harmony` | Color Harmony | Chấm điểm phối màu |
| `/cleanup` | Cleanup | Dọn tủ đồ |
| `/admin` | Admin Dashboard | Quản trị hệ thống |

---

## 3. Context toàn cục

### 3.1. AuthContext

File:

- `frontend/src/context/AuthContext.jsx`

Vai trò:

- Lưu trạng thái đăng nhập.
- Lưu user hiện tại.
- Gắn token vào request API.
- Cung cấp hàm login/logout/register.
- Điều hướng theo role/onboarding.

### 3.2. WeatherContext

File:

- `frontend/src/context/WeatherContext.jsx`

Vai trò:

- Lưu thời tiết hiện tại.
- Cho phép chọn thành phố.
- Cung cấp thông tin theme theo thời tiết.
- Hỗ trợ sidebar/navbar và các trang recommendation/packing/dashboard.

### 3.3. I18nContext

File:

- `frontend/src/i18n/I18nContext.jsx`
- `frontend/src/i18n/translations.js`
- `frontend/src/i18n/options.js`

Vai trò:

- Quản lý ngôn ngữ hiển thị.
- Project hiện ưu tiên tiếng Việt và tiếng Anh.
- Thực tế hiện tại nhiều chức năng đang dùng tiếng Việt là chính.

Lưu ý quan trọng:

- Text hiển thị cho người dùng phải là tiếng Việt có dấu.
- Không dùng text bị encode lỗi.
- Metadata nội bộ nên dùng helper label để tránh hiển thị `Tops`, `Bottoms`, `Regular` hoặc tiếng Việt không dấu ở UI.

---

## 4. API layer

File:

- `frontend/src/api.js`

Vai trò:

- Tạo Axios instance.
- Gắn base URL.
- Gắn token.
- Xử lý lỗi auth nếu cần.

Nguyên tắc:

- Page/component gọi API qua layer này thay vì tự lặp cấu hình Axios.
- Không để API key provider ngoài ở frontend.

---

## 5. Layout chính

### 5.0. Màn hình đăng nhập

Trang đăng nhập nằm tại:

- `frontend/src/pages/Login.jsx`

Trang này gom bốn mode trong cùng một giao diện:

- `login`: đăng nhập bằng email/mật khẩu.
- `register`: đăng ký tài khoản mới.
- `forgot`: gửi mã khôi phục mật khẩu qua email.
- `reset`: nhập mã xác nhận và đặt lại mật khẩu.

Phần đăng nhập bằng Google hiện được đặt sau nút submit chính của form, trong khối riêng có nhãn `Đăng nhập nhanh`. Thiết kế này giúp người dùng hiểu đây là một cách đăng nhập thay thế, không lẫn với luồng email/mật khẩu.

Chi tiết triển khai Google button:

- Frontend đọc `VITE_GOOGLE_CLIENT_ID` từ `import.meta.env`.
- Nếu có client id, `Login.jsx` tải script `https://accounts.google.com/gsi/client`.
- Nút Google được render bằng Google Identity Services, không tự vẽ lại để tránh sai chuẩn nhận diện của Google.
- Cấu hình nút hiện tại: `theme: 'filled_blue'`, `size: 'large'`, `shape: 'pill'`, `text: 'continue_with'` hoặc `signup_with`, `logo_alignment: 'left'`.
- Khu chứa nút dùng gradient xanh/trắng/hồng nhạt, viền xanh nhẹ và giới hạn chiều rộng khoảng 400px để nút không bị lệch trong form.
- CSS `.google-oauth-slot` trong `frontend/src/index.css` căn giữa iframe do Google render và thêm shadow nhẹ.
- Nếu thiếu client id, UI hiển thị nút fallback `Tiếp tục với Google`; khi bấm, app báo thiếu cấu hình thay vì làm vỡ trang.

### 5.1. Sidebar

Sau khi số module tăng, layout chuyển sang sidebar trái thay vì navbar ngang.

Lý do:

- Navbar ngang bị chật khi có nhiều chức năng.
- Sidebar dễ mở rộng.
- User có thể cuộn danh sách menu khi nhiều mục.
- Phù hợp app dashboard nhiều module.

Các mục sidebar chính:

- Tổng quan.
- Tủ đồ.
- Outfit.
- Kế hoạch.
- Hành lý.
- Lookbook.
- Báo cáo.
- Insight.
- Lịch mặc.
- Cần mua.
- Thử đồ.
- Màu.
- Dọn tủ.
- Quản trị nếu là admin.

Lưu ý UX:

- Sidebar nền tối cần chữ sáng đủ tương phản.
- Sidebar nền vàng/ngày cần chữ tối vừa phải.
- Active item phải rõ ràng.
- Không để menu bị che bởi user card/footer.

### 5.2. Floating Add Button

Component:

- `FloatingAddButton`

Vai trò:

- Nút tròn nhanh để thêm đồ.
- Giống nút nổi trong các ứng dụng hiện đại.
- Giúp user thêm đồ từ mọi trang.

---

## 6. Weather Theme

### 6.1. Mục tiêu

Theme theo thời tiết giúp app có trải nghiệm sinh động:

- Trời nắng: nền ấm, vàng sang.
- Trời mát: xanh dịu.
- Trời mưa: xanh/xám nhẹ.
- Ban đêm: nền tối sang trọng.

### 6.2. Nguyên tắc tương phản

Theme không chỉ đẹp mà phải đọc được.

Các điểm cần kiểm tra:

- Chữ trên nền tối phải đủ sáng.
- Card trong suốt trên nền tối không được làm chữ chìm.
- Sidebar ban đêm không được để chữ xám quá nhạt.
- Nền vàng ban ngày không được quá chói.
- Dropdown thời tiết phải có nền đủ đậm/mờ để không nhìn xuyên chữ phía sau.

### 6.3. Tránh lỗi thường gặp

Các lỗi đã từng cần sửa:

- Trời nắng nhưng nền vẫn hồng.
- Ban đêm nền đẹp nhưng chữ thiếu tương phản.
- Dropdown thời tiết trong suốt, chữ bị chồng lên nội dung phía sau.
- Weather label hiển thị mô tả không hợp lý với nhiệt độ.
- Trang Dọn tủ ở theme đêm dùng lớp `cleanup-surface` để tạo nền sáng rõ và ép màu chữ xám về xanh đen trên các card dày thông tin; không để chữ tối nằm trực tiếp trên nền indigo của theme.

---

## 7. Metadata label

File:

- `frontend/src/utils/metadataLabels.js`

Vai trò:

- Chuyển mã/nội dung metadata sang nhãn tiếng Việt có dấu.
- Ví dụ:
  - `Tops` → `Áo`
  - `Bottoms` → `Quần`
  - `Outerwear` → `Áo khoác`
  - `Regular` → `Vừa vặn`
  - `Relaxed` → `Rộng thoải mái`

Lý do:

- AI hoặc database có thể lưu text tiếng Anh hoặc không dấu.
- UI cần hiển thị thống nhất, dễ hiểu.
- Tránh tình trạng trang có chỗ tiếng Việt, chỗ tiếng Anh, chỗ không dấu.

---

## 8. UI theo từng nhóm trang

### 8.1. Login/Register

Mục tiêu:

- Giao diện đẹp, gọn trong màn hình laptop.
- Không phải kéo xuống mới thấy hết nội dung chính.
- Text tiếng Việt có dấu.
- Các tab đăng nhập/đăng ký/quên mật khẩu/nhập mã rõ ràng.

Lưu ý:

- Không dùng hiệu ứng quá nặng.
- Không để animation làm vỡ layout.
- Không để text bị encode sai.

### 8.2. Dashboard

Mục tiêu:

- Cho user thấy trạng thái tủ đồ nhanh.
- Không nhồi quá nhiều số liệu.
- Có CTA tạo outfit và thêm đồ.

Nội dung nên có:

- Độ sẵn sàng.
- Nhóm chính.
- Phong cách nổi bật.
- Màu chủ đạo.
- Gợi ý việc nên làm tiếp.

### 8.3. Wardrobe

Mục tiêu:

- Xem item rõ ràng.
- Bộ lọc gọn.
- Card item đủ ảnh, category, style/màu.
- Phân trang để không quá dài.

Lưu ý:

- Filter không nên chiếm quá nhiều chiều dọc.
- User mở trang nên thấy được item ngay, không phải cuộn nhiều.

### 8.4. Recommendation

Mục tiêu:

- Chọn dịp nhanh bằng chip.
- Có ô nhập ngữ cảnh cụ thể.
- Có phần bổ sung chi tiết theo dịp nếu cần.
- Outfit đề xuất hiển thị vừa màn hình laptop nhất có thể.

UX quan trọng:

- Người dùng có thể nhập “đi đá bóng”, “tiệc công ty”, “đi phỏng vấn” thay vì chỉ chọn dịp chung chung.
- Nếu không đủ item phù hợp, hệ thống nên báo rõ tủ đồ thiếu gì.
- Lý do gợi ý cần ngắn, dễ đọc và nói rõ vì sao chọn outfit.

### 8.5. Try-on

Mục tiêu:

- Ảnh người bên trái.
- Chọn đồ ở giữa.
- Kết quả bên phải để xem ngay.
- Không bắt người dùng kéo xuống mới thấy kết quả.

Logic UI:

- Hiển thị set đang thử theo đúng thứ tự thân người: phần trên trước, phần dưới sau.
- Người dùng click item theo thứ tự nào cũng được.
- Badge provider rõ ràng nhưng không làm rối.

### 8.6. Packing List

Mục tiêu:

- Form nhập chuyến đi rõ.
- Kết quả outfit theo ngày dễ xem.
- Checklist vali gọn.
- Không để tên item bị cắt quá nhiều bằng dấu `...`.

UX cần chú ý:

- Nếu nhập điểm đến khác, dropdown điểm đến có sẵn nên bị vô hiệu.
- Item card trong packing nên ưu tiên ảnh và thông tin ngắn.
- Checklist nên nhóm rõ: áo, quần/váy, áo khoác/lớp ngoài, giày, vật dụng thêm.

### 8.7. Lookbook

Mục tiêu:

- Album hiển thị như bộ sưu tập.
- Card album chỉ hiện 1-2 ảnh đại diện.
- Khi bấm album mới xem tất cả outfit bên trong.
- Thêm outfit phải đúng album đang chọn.

Tránh:

- Nhét tất cả outfit vào card album.
- Hiển thị outfit của album khác trong album đang xem.
- Tự thêm outfit công sở vào album đi học nếu user không chọn.

### 8.8. Admin Dashboard

Mục tiêu:

- Có số liệu hệ thống rõ.
- Quản lý user an toàn.
- Taxonomy gọn, lọc theo nhóm.

Lưu ý:

- Super admin phải hiện trạng thái cố định.
- Không cho khóa/hạ quyền super admin.
- Taxonomy cần tiếng Việt có dấu.

---

## 9. Responsive laptop

Mục tiêu chính của UI hiện tại là màn hình laptop phổ biến.

Các nguyên tắc:

- Tránh hero quá cao.
- Tránh card quá lớn khiến phải cuộn mới thấy nội dung chính.
- Với trang thao tác, item/kết quả phải nằm trong vùng nhìn đầu tiên nếu có thể.
- Font trong card/panel không quá lớn.
- Không để nút lưu/nút tạo lệch quá xa form.
- Không để card con nằm trong card quá nhiều lớp nếu không cần.

---

## 10. Checklist chống lỗi chữ

Các lỗi chữ từng gặp:

- Tiếng Việt không dấu.
- Text encode lỗi dạng mojibake hoặc Unicode escape bị hiển thị thẳng ra UI.
- Metadata tiếng Anh lẫn trong UI.
- Label `Regular`, `Tops`, `Bottoms`.

Cách kiểm tra:

```bash
# Tìm các mẫu mojibake/Unicode escape thường gặp, đồng thời kiểm tra metadata tiếng Anh.
rg -n "<regex-kiem-tra-encoding>|Tops|Bottoms|Regular" frontend/src backend docs
```

Không phải mọi kết quả `Tops/Bottoms` đều sai vì backend có thể dùng mã dữ liệu. Nhưng nếu xuất hiện trong text người dùng nhìn thấy thì cần map sang tiếng Việt.
