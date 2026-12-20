# AI Stylist Frontend

Frontend của AI Stylist được xây dựng bằng React và Vite. Ứng dụng chịu trách nhiệm hiển thị giao diện quản lý tủ đồ, gợi ý outfit, thử đồ AI, kế hoạch outfit, packing list, lookbook, báo cáo, insight, lịch mặc và wishlist.

## Lệnh chạy

```bash
npm install
npm run dev
npm run build
npm run lint
```

## Cấu trúc chính

- `src/App.jsx`: khai báo provider, layout và route chính.
- `src/main.jsx`: entry point render React app.
- `src/context`: quản lý auth state và weather theme.
- `src/i18n`: nhãn tiếng Việt/metadata hiển thị.
- `src/pages`: các trang chức năng.
- `src/components`: component dùng lại như sidebar, upload box và nút thêm nhanh.
- `src/utils`: helper chuyển metadata nội bộ sang nhãn người dùng.

Frontend gọi backend tại `http://localhost:5000` trong môi trường local.
