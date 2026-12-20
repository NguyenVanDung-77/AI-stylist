# Chức năng 07 - Wishlist / Danh sách cần mua

## 1. Mục tiêu chức năng

Wishlist là nơi hệ thống chuyển các khoảng trống trong tủ đồ thành kế hoạch mua sắm rõ ràng. Chức năng này không phải giỏ hàng thương mại điện tử, không tích hợp thanh toán, không liên kết shop thật và không phụ thuộc sản phẩm ngoài hệ thống.

Luồng thực tế của chức năng hiện tại là:

1. Người dùng chọn một mục tiêu mặc đồ, ví dụ `Đi làm nhiều hơn`, `Du lịch biển`, `Thể thao`.
2. Backend đọc tủ đồ hiện tại của user.
3. Backend phân tích nhóm đồ, màu sắc, mùa, style, dịp mặc và chất liệu/từ khóa trong metadata.
4. Hệ thống đưa ra các món nên mua ngoài đời, kèm mức ưu tiên và lý do.
5. Người dùng bấm thêm món phù hợp vào danh sách cần mua.
6. Khi mua xong ngoài đời, người dùng đánh dấu `Đã mua`, sau đó upload món đó vào tủ đồ như một item bình thường.

Chức năng này giúp người dùng tránh mua đồ theo cảm tính. Thay vì chỉ nói “nên mua thêm đồ”, hệ thống nói rõ nên mua gì, mua để phục vụ mục tiêu nào và vì sao món đó giúp tủ đồ dễ phối hơn.

## 2. Phạm vi hiện tại

Đã có trong code hiện tại:

- Chọn mục tiêu mua đồ trên trang `Cần mua`.
- Khi chọn mục tiêu `Thể thao`, frontend hiển thị thêm nhóm chi tiết con gồm `Đá bóng`, `Chạy bộ`, `Gym`.
- Trang đọc query `goal`, `mode`, `detail` từ URL để nhận điều hướng trực tiếp từ Outfit, ví dụ `/wishlist?goal=sport&mode=ai&detail=football`.
- Phân tích tủ đồ theo mục tiêu.
- Hiển thị chẩn đoán tủ đồ: tổng số món, màu chính, nhóm ưu tiên và khoảng trống phát hiện.
- Gợi ý món nên mua tiếp theo.
- Thêm từng gợi ý vào wishlist.
- Thêm tất cả gợi ý của mục tiêu hiện tại vào wishlist.
- Xem danh sách món đã lưu theo trạng thái.
- Đánh dấu món là `Đã mua`.
- Đánh dấu món là `Bỏ qua`.
- Xóa món khỏi wishlist.
- Backend vẫn hỗ trợ API tạo món thủ công qua `POST /api/wishlist`, nhưng giao diện hiện tại không còn đặt form nhập thủ công làm luồng chính.

Chưa có trong phạm vi hiện tại:

- Không có shop thật.
- Không có thanh toán.
- Không có so sánh giá.
- Không có link sản phẩm.
- Không tự động upload món đã mua vào tủ đồ. Người dùng vẫn upload riêng ở chức năng tủ đồ.
- Có 2 chế độ nguồn gợi ý: `AI chuyên gia` và `Rule hệ thống`.
- Chế độ `AI chuyên gia` dùng Groq để tư vấn linh động theo tủ đồ, hồ sơ cá nhân và mục tiêu mua sắm.
- Chế độ `Rule hệ thống` dùng bộ rule cố định trong backend, phù hợp khi cần demo logic ổn định.
- Nếu AI lỗi, hết quota, chưa cấu hình key hoặc trả dữ liệu không đúng định dạng, backend tự chuyển sang `rule_fallback` để chức năng vẫn hoạt động.

## 3. File liên quan

### 3.1. Frontend

| File | Vai trò |
| --- | --- |
| `frontend/src/pages/Wishlist.jsx` | Trang giao diện `Cần mua`, chọn mục tiêu, hiển thị phân tích, gợi ý và danh sách đã lưu. |
| `frontend/src/App.jsx` | Đăng ký route `/wishlist`. |
| `frontend/src/components/Navbar.jsx` | Hiển thị menu sidebar `Cần mua`. |

### 3.2. Backend

| File | Vai trò |
| --- | --- |
| `backend/src/routes/wishlist.routes.js` | Khai báo route `/api/wishlist`. |
| `backend/src/controllers/wishlist.controller.js` | Xử lý CRUD wishlist, phân tích khoảng trống tủ đồ và tạo gợi ý theo mục tiêu. |
| `backend/src/models/WishlistItem.js` | Schema MongoDB cho món cần mua. |
| `backend/src/models/WardrobeItem.js` | Nguồn dữ liệu tủ đồ để phân tích thiếu món. |
| `backend/src/models/User.js` | Cung cấp thông tin cơ bản của user cho prompt AI wishlist. |
| `backend/src/models/StyleProfile.js` | Cung cấp gu mặc, màu thích/tránh, form thích và dịp thường gặp cho AI wishlist. |
| `backend/src/models/BodyProfile.js` | Cung cấp thông tin vóc dáng/form ưu tiên cho AI wishlist. |
| `backend/src/services/groqClient.js` | Gọi Groq và xoay vòng API key khi dùng chế độ `AI chuyên gia`. |
| `backend/src/middlewares/authMiddleware.js` | Bảo vệ route, đưa `req.user._id` vào controller. |

### 3.3. Module liên quan gián tiếp

| File | Liên quan |
| --- | --- |
| `backend/src/controllers/admin.controller.js` | Admin dashboard thống kê số lượng wishlist. |
| `backend/src/controllers/insight.controller.js` | Insight cá nhân có thể đọc wishlist đang mở. |
| `backend/src/controllers/packing.controller.js` | Packing list dùng metadata mùa/category; wishlist bổ sung món thiếu cho chuyến đi. |
| `backend/src/controllers/wardrobe.controller.js` | Tủ đồ là nguồn dữ liệu chính cho wishlist. |

## 4. Thiết kế dữ liệu

Model chính: `backend/src/models/WishlistItem.js`.

```js
const wishlistItemSchema = new mongoose.Schema({
    userId: { type: String, required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    category: { type: String, default: 'Tops' },
    color_family: { type: String, default: 'Trung tinh' },
    season: { type: String, default: 'Bon mua' },
    priority: { type: String, enum: ['high', 'medium', 'low'], default: 'medium' },
    reason: { type: String, default: '', maxlength: 1000 },
    source: {
        type: String,
        enum: ['manual', 'wardrobe_gap', 'cleanup', 'ai'],
        default: 'manual'
    },
    status: {
        type: String,
        enum: ['open', 'bought', 'dismissed'],
        default: 'open',
        index: true
    }
}, { timestamps: true });
```

Ý nghĩa các trường:

| Trường | Ý nghĩa |
| --- | --- |
| `userId` | Chủ sở hữu món cần mua. Backend luôn lấy từ token, không lấy từ body frontend. |
| `title` | Tên món đề xuất, ví dụ `Áo sơ mi hoặc polo trắng/xanh nhạt`. |
| `category` | Nhóm đồ nên mua: `Tops`, `Bottoms`, `Outerwear`, `Shoes`, ... |
| `color_family` | Nhóm màu nên ưu tiên: `Trung tinh`, `Sang mau`, `Toi mau`, `Pastel`, `Noi bat`. |
| `season` | Mùa phù hợp: `Bon mua`, `Ha`, `Thu`, `Dong`. |
| `priority` | Mức ưu tiên mua: `high`, `medium`, `low`. |
| `reason` | Lý do nên mua món này. |
| `source` | Nguồn tạo wishlist: `manual`, `wardrobe_gap`, `cleanup` hoặc `ai`. Khi thêm gợi ý từ chế độ AI, frontend và backend lưu `ai`; khi dùng rule hoặc fallback, lưu `wardrobe_gap`. |
| `status` | Trạng thái: đang cần mua, đã mua hoặc đã bỏ qua. |
| `createdAt`, `updatedAt` | Sinh tự động bởi `{ timestamps: true }`. |

Index hiện tại:

```js
wishlistItemSchema.index({ userId: 1, status: 1, priority: 1 });
```

Index này phù hợp vì các màn hình chính đều lọc theo user, lọc theo trạng thái và sắp xếp theo độ ưu tiên.

## 5. API backend

Base path:

```text
/api/wishlist
```

Các route được khai báo trong `backend/src/routes/wishlist.routes.js`.

| Method | Endpoint | Controller | Chức năng |
| --- | --- | --- | --- |
| `GET` | `/api/wishlist` | `listWishlist` | Lấy danh sách món cần mua theo trạng thái. |
| `GET` | `/api/wishlist/suggestions` | `getSuggestions` | Lấy gợi ý mua đồ và phân tích tủ đồ theo mục tiêu. |
| `POST` | `/api/wishlist` | `createWishlistItem` | Tạo một món cần mua. UI hiện tại dùng API này khi thêm một gợi ý. |
| `POST` | `/api/wishlist/suggestions/import` | `importSuggestions` | Thêm tất cả gợi ý chưa trùng của mục tiêu hiện tại. |
| `PUT` | `/api/wishlist/:id` | `updateWishlistItem` | Cập nhật trạng thái hoặc thông tin món cần mua. |
| `DELETE` | `/api/wishlist/:id` | `deleteWishlistItem` | Xóa món cần mua của user hiện tại. |

Tất cả route `/api/wishlist` được bảo vệ bởi `requireAuth` từ `server.js`, nên request phải có JWT hợp lệ.

## 6. API lấy danh sách cần mua

```http
GET /api/wishlist?status=open
```

Tham số query:

| Query | Ý nghĩa |
| --- | --- |
| `status` | `open`, `bought`, `dismissed` hoặc `all`. Nếu không truyền, mặc định là `open`. |

Luồng xử lý trong `listWishlist`:

1. Lấy `userId` từ `req.user._id`.
2. Tạo query `{ userId }`.
3. Nếu `status !== 'all'`, thêm điều kiện `query.status = status`.
4. Query `WishlistItem.find(query).sort({ status: 1, createdAt: -1 }).lean()`.
5. Sort lại trong JavaScript theo `priorityWeight`, để `high` đứng trước `medium`, `low`.
6. Trả `{ items }` cho frontend.

Lý do sort lại bằng JavaScript: nếu sort chuỗi trực tiếp theo MongoDB, thứ tự alphabet không phản ánh đúng mức ưu tiên nghiệp vụ. `priorityWeight` ánh xạ:

```js
{ high: 3, medium: 2, low: 1 }
```

## 7. API gợi ý món nên mua theo mục tiêu

```http
GET /api/wishlist/suggestions?goal=sport&mode=ai&detail=football
```

Tham số query:

| Query | Ý nghĩa |
| --- | --- |
| `goal` | Mục tiêu mua đồ. Nếu không truyền, mặc định là `balanced`. |
| `mode` | Nguồn gợi ý: `ai` hoặc `rule`. Nếu không truyền, mặc định là `ai`. |
| `detail` | Chi tiết phụ của mục tiêu, hiện dùng cho thể thao như `football`, `running`, `gym`. Nếu không truyền, hệ thống xử lý theo goal chung. |

Response chính:

```json
{
  "suggestions": [],
  "analysis": {},
  "mode": "ai",
  "source": "ai",
  "fallback": false,
  "goals": {},
  "openItems": []
}
```

Trong đó:

| Trường | Ý nghĩa |
| --- | --- |
| `suggestions` | Danh sách món nên mua, đã lọc bỏ món đang có trong wishlist mở. |
| `analysis` | Chẩn đoán tủ đồ theo mục tiêu hiện tại. |
| `mode` | Chế độ người dùng yêu cầu: `ai` hoặc `rule`. |
| `analysis.detail` | Chi tiết đã chuẩn hóa, ví dụ `football` khi người dùng đi từ Outfit đá bóng. |
| `source` | Nguồn thực tế tạo gợi ý: `ai`, `rule` hoặc `rule_fallback`. |
| `fallback` | `true` nếu người dùng chọn AI nhưng backend phải quay về rule fallback. |
| `aiError` | Thông báo ngắn, an toàn để frontend báo rằng AI chưa khả dụng. Chỉ có khi fallback. |
| `goals` | Danh sách cấu hình mục tiêu từ backend. |
| `openItems` | Các wishlist item đang mở, dùng để chống gợi ý trùng. |

Các goal hiện tại trong `goalConfigs`:

| Mã goal | Nhãn hiển thị | Ý nghĩa |
| --- | --- | --- |
| `balanced` | Tủ đồ cân bằng | Bổ sung món nền tảng để phối được nhiều outfit. |
| `work_more` | Đi làm/công sở nhiều hơn | Ưu tiên món lịch sự, màu trung tính, dễ dùng khi họp/gặp khách. |
| `weekend` | Đi chơi cuối tuần | Ưu tiên món thoải mái, có điểm nhấn vừa đủ. |
| `beach_trip` | Du lịch biển | Ưu tiên đồ thoáng mát, short, màu sáng, dễ xếp vali. |
| `sport` | Tập luyện/thể thao | Ưu tiên món co giãn, nhẹ, thoáng. |
| `party` | Tiệc tùng/sự kiện | Ưu tiên món chỉn chu, có điểm nhấn nhưng không xuề xòa. |
| `travel_light` | Đi du lịch gọn vali | Ưu tiên món đa dụng, ít nhăn, phối lặp được nhiều ngày. |

## 8. Logic phân tích tủ đồ

Logic nằm trong `backend/src/controllers/wishlist.controller.js`.

Các helper chính:

| Helper | Vai trò |
| --- | --- |
| `countBy(items, field)` | Đếm số item theo field, ví dụ category hoặc color_family. |
| `priorityWeight(priority)` | Chuyển priority sang số để sort. |
| `normalizeText(value)` | Bỏ dấu tiếng Việt và đưa về lowercase để dò từ khóa ổn định hơn. |
| `itemText(item)` | Gom metadata của item thành một chuỗi tìm kiếm. |
| `itemHasAny(item, keywords)` | Kiểm tra item có chứa một trong các từ khóa cần tìm hay không. |
| `topCount(items)` | Đếm áo/phần trên. |
| `bottomCount(items)` | Đếm quần/váy/phần dưới. |
| `shoeCount(items)` | Đếm giày. |
| `hasNeutralTop(items)` | Kiểm tra có áo màu trung tính hoặc sáng màu dễ phối. |
| `hasDarkBottom(items)` | Kiểm tra có quần tối/trung tính. |
| `hasBreathableTop(items)` | Kiểm tra có áo thoáng mát cho hè/biển/thời tiết nóng. |
| `hasShortBottom(items)` | Kiểm tra có quần short hoặc món ngắn. |
| `hasSportBottom(items)` | Kiểm tra có quần vận động. |
| `normalizeGoalDetail(value)` | Chuẩn hóa chi tiết mục tiêu như `football`, `running`, `gym` từ query hoặc text tiếng Việt. |
| `hasFootballTop(items)` | Kiểm tra tủ có áo đá bóng, jersey, áo training, mesh, polyester hoặc dri-fit không. |
| `hasFootballBottom(items)` | Kiểm tra tủ có quần đá bóng/quần thể thao chuyên vận động không; quần short thường không còn được tính là đủ cho nhánh đá bóng. |
| `hasFootballShoes(items)` | Kiểm tra tủ có giày đá bóng/futsal, giày đinh, TF, IC hoặc từ khóa mặt sân không. |
| `hasOuterwear(items)` | Kiểm tra có áo khoác/lớp ngoài. |
| `hasFormalTop(items)` | Kiểm tra có áo lịch sự cho công sở/tiệc. |
| `buildGenericSuggestions(items)` | Tạo gợi ý nền tảng cho mọi tủ đồ. |
| `buildGoalSuggestions(items, goal, detail)` | Tạo gợi ý theo mục tiêu cụ thể và chi tiết phụ nếu có. |
| `buildGoalAnalysis(items, goal, detail)` | Tạo phần chẩn đoán tủ đồ để frontend hiển thị. Với `sport + football`, label/focus/description chuyển sang ngữ cảnh đá bóng. |
| `buildWardrobeGapSuggestions(items, goal, detail)` | Wrapper hiện tại gọi `buildGoalSuggestions`. |
| `buildAiWishlistSuggestions(...)` | Gọi Groq để sinh gợi ý mua sắm bằng tiếng Việt có dấu theo tủ đồ, profile và mục tiêu. |
| `buildWishlistSuggestions(...)` | Chọn nguồn gợi ý theo `mode`, dùng AI khi có thể và tự fallback sang rule khi AI lỗi. Với `sport + football`, rule chuyên đá bóng được ghim vào đầu danh sách trước khi trộn với AI. |
| `sanitizeSuggestion(raw)` | Chuẩn hóa dữ liệu AI trả về về đúng enum nội bộ trước khi lưu hoặc trả frontend. |
| `dedupeSuggestions(suggestions)` | Loại gợi ý trùng theo `title` và `category`. |

## 8.1. Hai nguồn gợi ý: AI và rule

Chức năng `Cần mua` hiện ưu tiên trải nghiệm tư vấn bằng AI, nhưng vẫn giữ rule engine làm nền ổn định.

### Chế độ `AI chuyên gia`

Frontend gửi:

```http
GET /api/wishlist/suggestions?goal=<selectedGoal>&mode=ai
```

Backend thực hiện:

1. Lấy tủ đồ của user từ `WardrobeItem`.
2. Lấy wishlist đang mở từ `WishlistItem` để chống trùng.
3. Lấy user, `StyleProfile` và `BodyProfile`.
4. Tạo `analysis` bằng `buildGoalAnalysis`.
5. Tạo một danh sách gợi ý nền bằng rule để AI có điểm tựa.
6. Gửi tóm tắt tủ đồ, hồ sơ cá nhân, mục tiêu và rule baseline sang Groq.
7. Yêu cầu Groq trả JSON có `suggestions` và `analysisNote`.
8. Dùng `sanitizeSuggestion` để ép dữ liệu AI về đúng enum của hệ thống.
9. Nếu `goal=sport&detail=football`, backend ghim các gợi ý rule chuyên đá bóng lên đầu danh sách trước khi trộn với gợi ý AI. Cách này giữ được câu chữ tự nhiên của AI nhưng không để mất các món bắt buộc như giày đá bóng/futsal, áo đá bóng/áo training và quần short thể thao chuyên dụng.
10. Lọc bỏ gợi ý đã có trong wishlist đang mở.

Chế độ này phù hợp khi người dùng muốn lời khuyên tự nhiên hơn, bám vào phong cách cá nhân và mục tiêu cụ thể hơn.

### Chế độ `Rule hệ thống`

Frontend gửi:

```http
GET /api/wishlist/suggestions?goal=<selectedGoal>&mode=rule
```

Backend không gọi Groq, chỉ dùng:

```js
buildWardrobeGapSuggestions(items, goal)
```

Chế độ này nhanh, dễ giải thích, phù hợp khi cần demo logic chắc chắn hoặc khi không muốn phụ thuộc provider AI.

### Cơ chế fallback

Nếu người dùng chọn `AI chuyên gia` nhưng Groq lỗi, chưa cấu hình key hoặc response không hợp lệ, `buildWishlistSuggestions` trả:

```json
{
  "mode": "ai",
  "source": "rule_fallback",
  "fallback": true,
  "aiError": "AI chưa khả dụng hoặc phản hồi chưa đúng định dạng, hệ thống đang dùng rule fallback."
}
```

Frontend hiển thị chip `Rule fallback` và thông báo nhẹ để người dùng hiểu vì sao kết quả đang đến từ rule.

## 9. Gợi ý nền tảng

`buildGenericSuggestions(items)` tạo các gợi ý cơ bản áp dụng cho nhiều mục tiêu:

- Nếu chưa có giày: gợi ý `Giày sneaker trắng`.
- Nếu chưa có áo: gợi ý `Áo thun basic trắng`.
- Nếu chưa có quần/váy: gợi ý `Quần tây đen`.
- Nếu chưa có áo khoác: gợi ý `Áo khoác mỏng`.
- Nếu tủ đồ có từ 5 món nhưng tỷ lệ màu trung tính thấp: gợi ý `Áo polo trắng hoặc xám`.
- Nếu tủ đồ có từ 5 món nhưng thiếu đồ hè/bốn mùa: gợi ý `Áo linen sáng màu`.
- Nếu tủ đồ có từ 6 món nhưng không có quần tối màu: gợi ý `Quần chinos tối màu`.
- Nếu tủ đồ có từ 7 món nhưng không có đồ thu/đông: gợi ý `Một món giữ ấm nhẹ`.

Các gợi ý này giúp tủ đồ có nền tảng phối đồ trước khi đi vào mục tiêu hẹp hơn.

## 10. Gợi ý theo mục tiêu

`buildGoalSuggestions(items, goal)` bắt đầu từ gợi ý nền tảng, sau đó thêm các rule theo mục tiêu.

### 10.1. `work_more`

Mục tiêu: đi làm hoặc công sở nhiều hơn.

Rule hiện tại:

- Nếu thiếu áo lịch sự: gợi ý `Áo sơ mi hoặc polo trắng/xanh nhạt`.
- Nếu thiếu quần dài tối/trung tính: gợi ý `Quần tây đen hoặc navy`.
- Nếu chưa có giày: gợi ý `Giày loafer hoặc sneaker trắng tối giản`.

### 10.2. `weekend`

Mục tiêu: đi chơi cuối tuần.

Rule hiện tại:

- Nếu thiếu áo basic dễ phối: gợi ý `Áo thun basic trắng hoặc xám`.
- Nếu tủ đồ thiếu màu pastel/sáng màu: gợi ý `Một áo màu pastel nhẹ`.

### 10.3. `beach_trip`

Mục tiêu: du lịch biển.

Rule hiện tại:

- Nếu thiếu áo thoáng mát: gợi ý `Áo linen hoặc áo thun cotton sáng màu`.
- Nếu thiếu quần short: gợi ý `Quần short kaki hoặc short thể thao trung tính`.
- Nếu chưa có giày/dép: gợi ý `Dép sandal hoặc sneaker nhẹ`.

### 10.4. `sport`

Mục tiêu: tập luyện hoặc thể thao.

Rule hiện tại:

- Nếu thiếu áo vận động: gợi ý `Áo thể thao thoáng khí`.
- Nếu thiếu quần vận động: gợi ý `Quần short thể thao hoặc jogger nhẹ`.
- Nếu chưa có giày: gợi ý `Giày chạy bộ hoặc giày training`.

Khi trang Outfit phát hiện người dùng cần outfit cho `Đá bóng` nhưng tủ đồ chưa có đủ món phù hợp, frontend chuyển sang trang Cần mua với query:

```text
/wishlist?goal=sport&mode=ai&detail=football
```

Trong trường hợp `detail=football`, backend ưu tiên nhánh riêng:

- Thiếu áo phù hợp: gợi ý `Áo đá bóng hoặc áo thể thao thoát mồ hôi`.
- Thiếu quần phù hợp: gợi ý `Quần short đá bóng hoặc short thể thao co giãn`.
- Thiếu giày phù hợp: gợi ý `Giày đá bóng hoặc giày futsal đúng mặt sân`.

Nhánh này được xử lý trong `buildGoalSuggestions(items, goal, detail)` tại `backend/src/controllers/wishlist.controller.js`. Các helper liên quan là `normalizeGoalDetail`, `hasFootballTop`, `hasFootballBottom` và `hasFootballShoes`. Mục tiêu là tránh gợi ý sai kiểu như sneaker thời trang cho nhu cầu đá bóng.

Điểm mới của logic hiện tại: quần short thường chỉ được xem là phương án tạm khi tạo Outfit, không được tính là đã đủ đồ đá bóng trong Wishlist. Vì vậy nếu tủ có short casual nhưng chưa có dấu hiệu `sport`, `training`, `polyester`, `football`, `futsal`, hệ thống vẫn gợi ý mua short đá bóng hoặc short thể thao co giãn.

Khi người dùng đang ở chế độ `AI chuyên gia`, rule football vẫn được ghim vào đầu trước khi trộn với output AI. Nhờ vậy trang `Cần mua` vẫn giữ lời khuyên cá nhân hóa, nhưng các món cốt lõi cho đá bóng không bị AI thay bằng sneaker trắng, sơ mi hoặc chinos của mục tiêu cân bằng.

### 10.5. `party`

Mục tiêu: tiệc tùng hoặc sự kiện.

Rule hiện tại:

- Nếu thiếu áo chỉn chu: gợi ý `Áo polo đứng form hoặc sơ mi tối giản`.
- Nếu thiếu quần tối màu: gợi ý `Quần dài tối màu dáng gọn`.

### 10.6. `travel_light`

Mục tiêu: đi du lịch gọn vali.

Rule hiện tại:

- Nếu thiếu áo trung tính ít nhăn: gợi ý `Áo thun/polo trung tính ít nhăn`.
- Nếu thiếu quần đa dụng tối màu: gợi ý `Quần dài đa dụng màu đen/navy`.
- Nếu thiếu lớp ngoài: gợi ý `Áo khoác mỏng chống nắng/mưa nhẹ`.

## 11. Chẩn đoán tủ đồ

`buildGoalAnalysis(items, goal)` trả về object dạng:

```js
{
  goal,
  label,
  description,
  focus,
  totalItems,
  categoryCounts,
  dominantColor,
  gaps,
  summary
}
```

Ý nghĩa:

| Trường | Ý nghĩa |
| --- | --- |
| `goal` | Mục tiêu đang phân tích. |
| `label` | Tên mục tiêu hiển thị. |
| `description` | Mô tả mục tiêu từ `goalConfigs`. |
| `focus` | Các nhóm nên ưu tiên khi mua. |
| `totalItems` | Tổng số món trong tủ đồ. |
| `categoryCounts` | Số lượng item theo category. |
| `dominantColor` | Nhóm màu xuất hiện nhiều nhất trong tủ đồ. |
| `gaps` | Danh sách khoảng trống phát hiện. |
| `summary` | Tóm tắt ngắn cho frontend. |

Ví dụ gap:

- `Thiếu áo để xoay vòng outfit.`
- `Thiếu quần/váy để tạo nhiều combo.`
- `Chưa có giày trong tủ đồ.`
- `Chưa có lớp ngoài cho mưa nhẹ, máy lạnh hoặc buổi tối.`
- `Mục tiêu thể thao còn thiếu quần vận động.`

## 12. Chống gợi ý trùng

Khi gọi `/api/wishlist/suggestions`, backend lấy thêm các wishlist item đang mở:

```js
WishlistItem.find({ userId, status: 'open' })
```

Sau đó tạo key:

```js
`${item.title}|${item.category}`.toLowerCase()
```

Nếu gợi ý mới có cùng `title` và `category` với món đang mở, backend loại bỏ gợi ý đó khỏi response. Nhờ vậy người dùng không thấy cùng một món lặp lại sau khi đã thêm vào danh sách cần mua.

## 13. Luồng frontend

Trang `frontend/src/pages/Wishlist.jsx` có các vùng chính:

1. Header `Phân tích món nên mua`.
2. Cụm chọn mục tiêu mua đồ.
3. Khu `Món nên mua tiếp theo`.
4. Khu `Chẩn đoán tủ đồ`.
5. Khu `Danh sách đã lưu`.

Các state chính:

| State | Vai trò |
| --- | --- |
| `items` | Danh sách wishlist item đã lưu. |
| `suggestions` | Gợi ý món nên mua từ backend. |
| `analysis` | Chẩn đoán tủ đồ theo mục tiêu hiện tại. |
| `status` | Filter danh sách đã lưu: `open`, `bought`, `dismissed`, `all`. |
| `selectedGoal` | Mục tiêu đang chọn. Mặc định là `balanced`. |
| `selectedDetail` | Chi tiết phụ của mục tiêu, hiện dùng cho `football`, `running`, `gym`. State này được đồng bộ với query `detail` trên URL. |
| `suggestionMode` | Chế độ gợi ý người dùng chọn: `ai` hoặc `rule`. Mặc định là `ai`. |
| `suggestionSource` | Nguồn thực tế backend trả về: `ai`, `rule` hoặc `rule_fallback`. |
| `fallbackNotice` | Thông báo khi AI không khả dụng và backend phải dùng rule fallback. |
| `loading` | Trạng thái tải dữ liệu. |
| `saving` | Trạng thái đang thêm gợi ý. |
| `message`, `error` | Thông báo thành công hoặc lỗi. |

Khi mở trang hoặc đổi mục tiêu/status, frontend gọi:

```js
GET /api/wishlist?status=<status>
GET /api/wishlist/suggestions?goal=<selectedGoal>&mode=<suggestionMode>&detail=<selectedDetail>
```

Khi user đổi mục tiêu, đổi chi tiết thể thao hoặc đổi nguồn gợi ý, `Wishlist.jsx` gọi `syncQuerySelection(...)` để đồng bộ lại query `goal`, `mode`, `detail` trên URL. Nếu mục tiêu không phải `sport`, `selectedDetail` được xóa để tránh dùng nhầm detail cũ cho mục tiêu khác.

Nếu trang Cần mua được mở từ luồng Outfit thiếu đồ chuyên biệt, frontend đọc query ngay lúc khởi tạo state:

```js
GET /api/wishlist/suggestions?goal=sport&mode=ai&detail=football
```

`detail` hiện hỗ trợ các ngữ cảnh thể thao con như `football`, `running`, `gym`. Với `football`, AI prompt và rule fallback đều hiểu đây là nhu cầu đá bóng, không phải thể thao chung. UI cũng hiển thị badge `Đá bóng` trong khu kết quả để người dùng biết đang xem đúng ngữ cảnh.

Khi bấm `Thêm vào cần mua`, frontend gọi:

```js
POST /api/wishlist
```

Payload là chính object gợi ý từ backend, cộng thêm:

```js
source: suggestionSource === 'ai' ? 'ai' : 'wardrobe_gap'
```

Khi bấm `Thêm tất cả gợi ý`, frontend gọi:

```js
POST /api/wishlist/suggestions/import
```

Body:

```json
{
  "goal": "sport",
  "detail": "football",
  "mode": "ai"
}
```

## 14. Vì sao không còn form nhập thủ công trên UI chính?

Trước đây trang `Cần mua` có form để người dùng tự nhập món cần mua. Sau khi nâng cấp chức năng, UX chính được đổi thành:

- Hệ thống tự phân tích tủ đồ.
- Người dùng chọn mục tiêu.
- Người dùng thêm món từ gợi ý có lý do rõ ràng.

Cách này hợp với định hướng đồ án hơn, vì thể hiện hệ thống có khả năng phân tích dữ liệu thay vì chỉ là một checklist nhập tay. Backend vẫn giữ API `POST /api/wishlist`, vì API này cần cho việc thêm từng gợi ý vào danh sách và vẫn có thể dùng cho luồng thủ công nếu sau này muốn mở lại.

## 15. PlantUML - Load trang Cần mua

```plantuml
@startuml
actor User
participant "Wishlist.jsx" as FE
participant "wishlist.routes.js" as Route
participant "wishlist.controller.js" as Controller
database "WishlistItem" as Wishlist
database "WardrobeItem" as Wardrobe
database "User/Profile" as Profile
participant "groqClient.js" as Groq

User -> FE: Mở trang Cần mua
FE -> Route: GET /api/wishlist?status=open
Route -> Controller: listWishlist(req)
Controller -> Wishlist: find({ userId, status: "open" })
Wishlist --> Controller: items
Controller --> FE: { items }

FE -> Route: GET /api/wishlist/suggestions?goal=balanced&mode=ai
Route -> Controller: getSuggestions(req)
Controller -> Wardrobe: find({ userId })
Wardrobe --> Controller: wardrobeItems
Controller -> Wishlist: find({ userId, status: "open" })
Wishlist --> Controller: openItems
Controller -> Profile: find user/style/body profile
Profile --> Controller: user, styleProfile, bodyProfile
Controller -> Controller: buildGoalAnalysis(wardrobeItems, goal)
alt mode = ai và Groq khả dụng
  Controller -> Groq: gửi tóm tắt tủ đồ, profile, goal, rule baseline
  Groq --> Controller: JSON suggestions
  Controller -> Controller: sanitizeSuggestion() + dedupeSuggestions()
else mode = rule hoặc AI fallback
  Controller -> Controller: buildWardrobeGapSuggestions(wardrobeItems, goal)
end
Controller -> Controller: Lọc gợi ý đã có trong openItems
Controller --> FE: { suggestions, analysis, mode, source, fallback, goals, openItems }
FE --> User: Hiển thị gợi ý và chẩn đoán tủ đồ
@enduml
```

## 16. PlantUML - Đổi mục tiêu mua đồ

```plantuml
@startuml
actor User
participant "Wishlist.jsx" as FE
participant "wishlist.controller.js" as Controller
database "WardrobeItem" as Wardrobe
database "WishlistItem" as Wishlist

User -> FE: Chọn mục tiêu Thể thao
FE -> FE: setSelectedGoal("sport")
FE --> User: Hiển thị chi tiết Thể thao: Đá bóng, Chạy bộ, Gym
User -> FE: Chọn Đá bóng
FE -> FE: setSelectedDetail("football") + syncQuerySelection()
FE -> Controller: GET /api/wishlist/suggestions?goal=sport&mode=<suggestionMode>&detail=football
Controller -> Wardrobe: find({ userId })
Controller -> Wishlist: find({ userId, status: "open" })
Controller -> Controller: buildGoalAnalysis(items, "sport", "football")
alt suggestionMode = ai
  Controller -> Controller: buildAiWishlistSuggestions(...)
  Controller -> Controller: Ghim rule football trước output AI
else suggestionMode = rule
  Controller -> Controller: buildGoalSuggestions(items, "sport", "football")
end
Controller --> FE: suggestions + analysis
FE --> User: Hiển thị giày đá bóng/futsal, áo đá bóng/áo training, short đá bóng nếu tủ đồ thiếu
@enduml
```

## 17. PlantUML - Thêm một gợi ý vào danh sách cần mua

```plantuml
@startuml
actor User
participant "Wishlist.jsx" as FE
participant "wishlist.routes.js" as Route
participant "wishlist.controller.js" as Controller
database "WishlistItem" as Wishlist

User -> FE: Bấm Thêm vào cần mua
FE -> Route: POST /api/wishlist
Route -> Controller: createWishlistItem(req)
Controller -> Wishlist: create({ userId, title, category, color_family, season, priority, reason, source })
Wishlist --> Controller: item đã tạo
Controller --> FE: message, item
FE -> FE: fetchData()
FE --> User: Món biến mất khỏi gợi ý và xuất hiện ở danh sách đã lưu
@enduml
```

## 18. PlantUML - Thêm tất cả gợi ý của mục tiêu hiện tại

```plantuml
@startuml
actor User
participant "Wishlist.jsx" as FE
participant "wishlist.controller.js" as Controller
database "WardrobeItem" as Wardrobe
database "WishlistItem" as Wishlist

User -> FE: Bấm Thêm tất cả gợi ý
FE -> Controller: POST /api/wishlist/suggestions/import { goal, mode }
Controller -> Wardrobe: find({ userId })
Controller -> Wishlist: find({ userId, status: "open" })
Controller -> Controller: buildWishlistSuggestions(...)
Controller -> Controller: Lọc gợi ý đã có trong wishlist mở
Controller -> Wishlist: insertMany(docs với source ai hoặc wardrobe_gap)
Wishlist --> Controller: created
Controller --> FE: message, items, mode, source, fallback
FE -> FE: fetchData()
FE --> User: Danh sách cần mua được cập nhật
@enduml
```

## 19. PlantUML - Cập nhật trạng thái món cần mua

```plantuml
@startuml
actor User
participant "Wishlist.jsx" as FE
participant "wishlist.controller.js" as Controller
database "WishlistItem" as Wishlist

User -> FE: Bấm Đã mua hoặc Bỏ qua
FE -> Controller: PUT /api/wishlist/:id
Controller -> Wishlist: findOneAndUpdate({ _id, userId }, { status })
Wishlist --> Controller: item sau cập nhật
Controller --> FE: message, item
FE -> FE: fetchData()
FE --> User: Danh sách đã lưu được cập nhật theo filter hiện tại
@enduml
```

## 20. Bảo mật và phân quyền

Các nguyên tắc bảo mật đang có:

- Mọi API wishlist yêu cầu JWT.
- Backend lấy `userId` từ `req.user._id`, không tin `userId` gửi từ frontend.
- `PUT /api/wishlist/:id` dùng `findOneAndUpdate({ _id: req.params.id, userId }, update, { new: true })`.
- `DELETE /api/wishlist/:id` dùng `findOneAndDelete({ _id: req.params.id, userId })`.
- User không thể sửa hoặc xóa wishlist item của user khác nếu chỉ đoán `_id`.
- Không lưu dữ liệu thanh toán, địa chỉ giao hàng hoặc thông tin mua hàng nhạy cảm.

## 21. Liên kết với các chức năng khác

Wishlist liên kết với các module sau:

- `Tủ đồ`: nguồn dữ liệu để phát hiện thiếu category, màu, mùa và style.
- `Stylist AI`: nếu tủ đồ thiếu món đúng dịp, wishlist là nơi gợi ý mua món bổ sung.
- `Packing List`: mục tiêu `Du lịch biển` và `Du lịch gọn vali` hỗ trợ người dùng mua trước món thiếu cho chuyến đi.
- `Tủ đồ theo mùa`: wishlist dùng trường `season` để đề xuất đồ hè, đồ lạnh hoặc đồ bốn mùa.
- `Insight`: có thể đọc wishlist đang mở để hiển thị kế hoạch mua sắm còn tồn tại.
- `Admin Dashboard`: thống kê số lượng wishlist item trong hệ thống.

## 22. Hạn chế hiện tại

- Chế độ AI phụ thuộc cấu hình Groq và chất lượng response JSON; khi AI không khả dụng, backend dùng rule fallback.
- Chưa có ngân sách mua sắm.
- Chưa có link shop hoặc sản phẩm thật.
- Chưa tự động kiểm tra món đã mua có được upload lại vào tủ đồ hay chưa.
- Chưa có tính năng gom wishlist theo chuyến đi hoặc theo tháng.
- Các rule phụ thuộc chất lượng metadata của `WardrobeItem`; nếu category/style/season sai, gợi ý có thể kém chính xác.

## 23. Checklist test

1. Đăng nhập user thường.
2. Vào trang `Cần mua`.
3. Kiểm tra trang hiển thị cụm chọn mục tiêu.
4. Để nguồn gợi ý là `AI chuyên gia`, chọn một mục tiêu và kiểm tra card gợi ý có lý do tự nhiên, bám mục tiêu.
5. Chuyển nguồn gợi ý sang `Rule hệ thống`, kiểm tra kết quả vẫn chạy nhanh và có logic ổn định.
6. Nếu tắt hoặc thiếu Groq key, chọn `AI chuyên gia` và kiểm tra frontend hiện chip `Rule fallback`.
7. Chọn `Thể thao`, kiểm tra nếu tủ thiếu đồ vận động thì có gợi ý áo thể thao, quần vận động hoặc giày training.
8. Chọn `Thể thao` rồi chọn chi tiết `Đá bóng`, kiểm tra URL có `goal=sport&detail=football`.
9. Với tủ đồ thiếu đồ bóng đá chuyên dụng, kiểm tra gợi ý có `Giày đá bóng hoặc giày futsal đúng mặt sân`, `Áo đá bóng hoặc áo thể thao thoát mồ hôi`, `Quần short đá bóng hoặc short thể thao co giãn` nếu các nhóm đó còn thiếu.
10. Với tủ có quần short thường nhưng chưa có quần thể thao, kiểm tra Wishlist vẫn gợi ý short đá bóng/short thể thao co giãn.
11. Mở từ nút `Xem gợi ý cần mua` ở trang Outfit đá bóng, kiểm tra trang Cần mua tự chọn `Thể thao` và badge `Đá bóng`.
12. Chọn `Du lịch biển`, kiểm tra có gợi ý áo thoáng, quần short hoặc dép/sandal nếu tủ thiếu.
13. Chọn `Đi làm nhiều hơn`, kiểm tra có gợi ý áo sơ mi/polo, quần tây hoặc giày lịch sự nếu tủ thiếu.
14. Bấm `Thêm vào cần mua` trên một card gợi ý.
15. Kiểm tra món đó xuất hiện trong `Danh sách đã lưu`.
16. Refresh trang, kiểm tra món vừa thêm không còn lặp lại trong phần gợi ý.
17. Bấm `Thêm tất cả gợi ý`, kiểm tra chỉ các gợi ý chưa trùng được thêm.
18. Đánh dấu một món là `Đã mua`.
19. Chuyển filter sang `Đã mua`, kiểm tra món vừa cập nhật xuất hiện.
20. Đánh dấu một món là `Bỏ qua`.
21. Chuyển filter sang `Đã bỏ qua`, kiểm tra món xuất hiện đúng.
22. Xóa một món, refresh trang và kiểm tra item không còn trong danh sách.

## 24. Ghi chú thiết kế

Thiết kế hiện tại cố ý tách việc “mua ngoài đời” và “thêm vào tủ đồ trong app” thành hai hành động riêng:

- Wishlist chỉ trả lời câu hỏi: **Tôi nên mua món gì để tủ đồ phục vụ mục tiêu tốt hơn?**
- Tủ đồ trả lời câu hỏi: **Tôi đang sở hữu những món nào và metadata của chúng là gì?**

Cách tách này giúp hệ thống đơn giản, dễ demo và không biến project thành sàn thương mại điện tử. Nó cũng hợp với mô hình đồ án tốt nghiệp vì thể hiện được phân tích dữ liệu, rule engine, quản lý trạng thái và liên kết giữa nhiều module.
