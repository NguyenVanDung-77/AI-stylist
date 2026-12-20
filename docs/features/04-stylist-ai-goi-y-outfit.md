# Nhóm chức năng 4: Stylist AI và gợi ý outfit

## 1. Mục tiêu chức năng

Stylist AI là chức năng giúp người dùng tạo outfit từ chính các món đồ đã có trong tủ. Người dùng chọn hoặc nhập ngữ cảnh mặc đồ, hệ thống sẽ kết hợp metadata tủ đồ, thời tiết hiện tại, lịch sử mặc, phong thủy tùy chọn và rule engine để chọn bộ phù hợp.

Mục tiêu của chức năng này không phải là để AI tự quyết toàn bộ. Project hiện tại đi theo hướng kết hợp:

- Rule engine để đảm bảo logic phối đồ ổn định.
- Scoring để chấm điểm từng combo.
- Groq API để viết giải thích tự nhiên khi có key và provider hoạt động.
- Fallback scoring để chức năng vẫn chạy khi AI bị lỗi hoặc bị giới hạn.

Cách thiết kế này phù hợp với định hướng web nhẹ, nhiều tính năng, không phụ thuộc vào kiến trúc AI local nặng.

## 2. Phạm vi hiện tại

### 2.1. Đã có trong project

Chức năng hiện tại đã có:

- Chọn dịp nhanh bằng chip, ví dụ hằng ngày, công sở, đi chơi, hẹn hò, tiệc tùng, thể thao.
- Nhập ngữ cảnh tùy chỉnh, ví dụ đi phỏng vấn, đi đá bóng, đi tiệc công ty.
- Chọn chi tiết phụ theo từng dịp để AI hiểu sát hơn.
- Lấy thời tiết hiện tại theo thành phố đang chọn.
- Chấm điểm outfit theo màu sắc, dịp mặc, thời tiết, độ mới và phong thủy nếu bật.
- Rule engine backend để loại hoặc phạt các phối đồ không hợp lý.
- Gợi ý outfit bằng scoring nội bộ.
- Gọi Groq để chọn candidate và viết giải thích khi có API key.
- Fallback sang scoring nếu Groq lỗi.
- Khi outfit theo ngữ cảnh chuyên biệt như `Đá bóng` chỉ là phương án tạm từ tủ đồ hiện có, hệ thống trả thêm `wishlistAdvice` để nhắc người dùng chuẩn bị món chuyên dụng hơn.
- Frontend hiển thị banner gợi ý sang trang `Cần mua` với nút `Xem gợi ý cần mua`, ví dụ chuyển đến `/wishlist?goal=sport&mode=ai&detail=football`.
- Frontend lưu nháp kết quả Outfit đang xem vào `sessionStorage` theo từng user để khi người dùng chuyển sang trang khác rồi quay lại, outfit vừa tạo, dịp đã chọn, thời tiết, phong thủy, thông báo và lỗi vẫn được khôi phục.
- Người dùng có thể bấm `Hợp gu`, `Chưa hợp` hoặc đánh giá 1–5 sao; phản hồi được lưu để điều chỉnh gợi ý tiếp theo.
- Score vẫn do rule engine quyết định nền tảng, nhưng nhận thêm `personalizationAdjustment` có giới hạn từ -18 đến 18 điểm khi đã có dữ liệu.
- Lưu outfit vào lịch sử.
- Đánh dấu outfit đã mặc hôm nay.
- Xem lịch sử outfit, yêu thích, đánh dấu đã mặc và xóa lịch sử.

### 2.2. Chưa phải trọng tâm hiện tại

Các phần sau chưa phải lõi của chức năng này:

- Tự sinh ảnh outfit mới.
- Tự mua hàng hoặc liên kết sàn thương mại điện tử.
- Huấn luyện hoặc fine-tune mô hình machine learning riêng theo từng người dùng. Cá nhân hóa hiện tại là affinity scoring có kiểm soát, không phải mô hình tự huấn luyện.
- Tạo lịch tự động không cần người dùng xác nhận.
- Tự động phối nhiều layer phức tạp như phụ kiện, mũ, túi, đồng hồ ở mức production.

Các phần này có thể mở rộng sau khi rule và dữ liệu mặc đồ đủ ổn định.

## 3. Thiết kế tổng thể

Luồng gợi ý outfit hiện tại:

1. Người dùng chọn dịp nhanh hoặc nhập ngữ cảnh cụ thể.
2. Frontend gửi dịp, ngữ cảnh, thời tiết, ngày phong thủy và mục tiêu phong thủy về backend.
3. Backend lấy thông tin user, tủ đồ, lịch sử outfit gần đây và profile cá nhân hóa từ feedback/rating.
4. Backend lấy thời tiết hiện tại nếu frontend không gửi override.
5. Backend tính phong thủy nếu user bật chế độ này.
6. Backend tạo nhiều candidate outfit từ các món trong tủ.
7. Rule engine chấm/phạt candidate theo ngữ cảnh và thời tiết.
8. Scoring tổng hợp điểm màu, dịp, thời tiết, độ mới và phong thủy; nếu có bằng chứng, lớp cá nhân hóa điều chỉnh điểm ở biên độ giới hạn.
9. Nếu có Groq key, backend gửi danh sách candidate đã chấm điểm để Groq chọn và viết giải thích.
10. Nếu Groq lỗi hoặc không có key, backend dùng candidate scoring tốt nhất.
11. Frontend hiển thị outfit, điểm, lý do gợi ý và nút lưu.
12. Nếu response có `wishlistAdvice`, hoặc frontend tự phát hiện outfit `Đá bóng` còn thiếu áo/quần/giày chuyên dụng, trang Outfit hiển thị banner cảnh báo nhẹ và nút dẫn sang trang `Cần mua`.

Điểm quan trọng: AI không tự chọn từ dữ liệu thô hoàn toàn. Backend đã tạo candidate và chấm điểm trước, Groq chỉ hỗ trợ chọn trong danh sách hợp lệ và viết giải thích tự nhiên.

## 4. Các file liên quan

| File | Vai trò |
| --- | --- |
| `frontend/src/pages/Recommendation.jsx` | Trang gợi ý outfit chính. |
| `frontend/src/pages/OutfitHistory.jsx` | Trang lịch sử outfit đã lưu. |
| `backend/src/routes/recommendation.routes.js` | Khai báo route cho gợi ý, lưu và lịch sử outfit. |
| `backend/src/controllers/recommendation.controller.js` | Xử lý rule engine, scoring, Groq fallback, lưu outfit và lịch sử. |
| `backend/src/models/Outfit.js` | Model lưu outfit đã gợi ý/lưu. |
| `backend/src/models/RecommendationFeedback.js` | Lưu like, dislike, rating và sự kiện thay món của outfit. |
| `backend/src/models/WardrobeItem.js` | Nguồn dữ liệu item để tạo outfit. |
| `backend/src/models/WearLog.js` | Ghi nhận outfit hoặc item đã mặc. |
| `backend/src/models/User.js` | Lấy thông tin user phục vụ ngữ cảnh cá nhân. |
| `backend/src/services/weatherClient.js` | Lấy và chuẩn hóa thời tiết từ OpenWeather. |
| `backend/src/services/fengShui.service.js` | Tính mệnh, màu ngũ hành, âm lịch và can chi ngày. |
| `backend/src/services/groqClient.js` | Quản lý Groq API key và xoay vòng key. |
| `backend/src/services/colorTheory.js` | Tính điểm hài hòa màu sắc. |
| `backend/src/services/personalization.service.js` | Tổng hợp tín hiệu gu và điều chỉnh điểm candidate có giới hạn. |

## 5. Mô hình dữ liệu

### 5.1. Outfit

`Outfit` là model lưu các outfit đã được tạo hoặc lưu vào lịch sử.

| Trường | Kiểu dữ liệu | Ý nghĩa |
| --- | --- | --- |
| `userId` | `String` | Chủ sở hữu outfit. |
| `items` | `ObjectId[]` | Danh sách item thuộc `WardrobeItem`. |
| `occasion` | `String` | Dịp hoặc ngữ cảnh mặc đồ. |
| `source` | `String` | Nguồn gợi ý: `groq`, `fallback`, hoặc `scoring`. |
| `explanation` | `String` | Lý do gợi ý outfit. |
| `scores.colorScore` | `Number` | Điểm màu sắc. |
| `scores.occasionScore` | `Number` | Điểm phù hợp dịp mặc. |
| `scores.weatherScore` | `Number` | Điểm phù hợp thời tiết. |
| `scores.recencyScore` | `Number` | Điểm độ mới, dựa vào lịch sử mặc. |
| `scores.fengShuiScore` | `Number` | Điểm phong thủy nếu bật. |
| `scores.personalizationAdjustment` | `Number` | Điều chỉnh score theo dữ liệu gu, giới hạn từ -18 đến 18. |
| `scores.personalizationNotes` | `String[]` | Ghi chú ngắn giải thích điều chỉnh khi có xu hướng rõ. |
| `scores.totalScore` | `Number` | Điểm tổng. |
| `isFavorite` | `Boolean` | Outfit yêu thích. |
| `wornDate` | `Date` | Ngày đánh dấu đã mặc. |
| `createdAt` | `Date` | Ngày tạo. |
| `updatedAt` | `Date` | Ngày cập nhật. |

### 5.2. WardrobeItem trong gợi ý outfit

Các trường của `WardrobeItem` được dùng nhiều nhất:

- `category`: phân loại phần trên, phần dưới, giày.
- `style`: kiểm tra phong cách với dịp.
- `occasion`: kiểm tra item có hợp dịp không.
- `color_family`: tính điểm màu và phong thủy.
- `hex_colors`: tính điểm hài hòa màu.
- `season`: kiểm tra mùa và thời tiết.
- `material`: kiểm tra nóng/lạnh, thoáng/ấm.
- `fit`: kiểm tra form gọn, rộng, relaxed.
- `length`: kiểm tra short/long cho biển, thể thao, công sở.
- `warmth_level`: tránh đồ quá ấm khi trời nóng.
- `last_worn_date`: tính độ mới.

### 5.3. WearLog

`WearLog` ghi lại ngày người dùng mặc outfit hoặc item. Dữ liệu này giúp:

- Tính món nào mặc gần đây.
- Giảm lặp lại outfit.
- Cập nhật `last_worn_date` cho item.
- Làm dữ liệu cho báo cáo cá nhân và dọn tủ.

### 5.4. RecommendationFeedback

`RecommendationFeedback` lưu phản hồi trực tiếp cho một outfit đang xem. Một phản hồi luôn gắn với ít nhất áo và quần/váy thuộc tủ của chính user. `like`, `dislike`, `rating` và sự kiện `replace` được quy đổi thành tín hiệu dương/âm cho item, style, màu, fit, category, mùa và dịp.

Khi tạo gợi ý, service đọc tối đa 160 feedback và 160 WearLog có rating gần nhất, kết hợp item yêu thích cùng StyleProfile. Sau đó `applyPersonalization` chỉ cộng/trừ vào score nền, không bỏ qua rule thời tiết/dịp và không vượt quá biên độ -18 đến 18. Profile chỉ hiển thị `active` khi có từ hai bằng chứng trở lên.

## 6. API backend

Tất cả API chính nằm dưới route:

```text
/api/recommendation
```

### 6.1. Tạo gợi ý outfit

```http
POST /api/recommendation/generate
```

Body thường gồm:

| Trường | Ý nghĩa |
| --- | --- |
| `occasion` | Dịp nhanh được chọn. |
| `customOccasion` | Ngữ cảnh cụ thể người dùng nhập hoặc chọn thêm. |
| `weatherCity` | Thành phố thời tiết. |
| `weatherLat` | Vĩ độ nếu có. |
| `weatherLon` | Kinh độ nếu có. |
| `useFengShui` | Có bật gợi ý phong thủy hay không. |
| `fengShuiDate` | Ngày dùng để tính phong thủy. |
| `fengShuiGoal` | Mục tiêu phong thủy như cân bằng, tài lộc, tự tin. |

Response chính:

```json
{
  "source": "scoring",
  "outfit": {
    "wishlistAdvice": {
      "title": "Nên bổ sung đồ đá bóng chuyên dụng",
      "message": "Outfit này ưu tiên đồ ngắn, thoáng và dễ vận động vì tủ đồ hiện tại chưa có đủ đồ chuyên cho đá bóng.",
      "goal": "sport",
      "mode": "ai",
      "detail": "football",
      "missingItems": [
        "giày đá bóng/futsal đúng mặt sân"
      ]
    }
  },
  "weather": {},
  "candidates": [],
  "fengShui": {}
}
```

### 6.2. Đổi một món trong outfit đang gợi ý

```http
POST /api/recommendation/replace
```

Endpoint này phục vụ chức năng **Gợi ý thay thế món**. Khi người dùng đã có một outfit được tạo ở trang `Outfit` nhưng không thích một món cụ thể, frontend gửi outfit hiện tại và vai trò cần đổi về backend. Backend không đổi ngẫu nhiên ở frontend, mà chấm lại bằng cùng rule engine đang dùng cho gợi ý outfit.

Body thường gồm:

| Trường | Ý nghĩa |
| --- | --- |
| `currentItemIds.top` | `_id` của món phần trên hiện tại. Bắt buộc. |
| `currentItemIds.bottom` | `_id` của món phần dưới hiện tại. Bắt buộc. |
| `currentItemIds.shoes` | `_id` của giày hiện tại nếu outfit có giày. Không bắt buộc. |
| `target` | Vai trò muốn đổi: `top`, `bottom`, `shoes` hoặc `similar`. |
| `occasion` | Dịp chính đang dùng để tạo outfit. |
| `customOccasion` | Ngữ cảnh chi tiết, ví dụ `đi đá bóng`, `tiệc công ty`. |
| `weatherCity`, `weatherLat`, `weatherLon` | Thông tin vị trí để backend lấy thời tiết hiện tại. |
| `useFengShui`, `fengShuiDate`, `fengShuiGoal` | Cấu hình phong thủy nếu người dùng bật chế độ này. |

Response chính:

```json
{
  "status": "success",
  "source": "scoring",
  "replacedTarget": "top",
  "message": "Đã đổi áo phù hợp hơn.",
  "outfit": {},
  "weather": {},
  "fengShui": {}
}
```

Các điểm quan trọng trong backend:

- Handler chính: `replaceRecommendationItem` trong `backend/src/controllers/recommendation.controller.js`.
- Route: `router.post('/replace', recommendationController.replaceRecommendationItem)` trong `backend/src/routes/recommendation.routes.js`.
- Backend kiểm tra `currentItemIds.top` và `currentItemIds.bottom` trước khi đổi. Nếu thiếu áo hoặc quần/váy, API trả lỗi `400`.
- Backend chỉ lấy item thuộc `userId` hiện tại. User không thể gửi id item của người khác để đổi vào outfit.
- Nếu `target = similar`, backend gọi `resolveReplacementTarget` để tìm món chưa hợp nhất trong outfit hiện tại dựa trên điểm dịp, thời tiết và độ mới.
- Backend gọi `buildReplacementCandidates` để tạo các phương án thay thế, sau đó sort theo `scores.totalScore`.
- Outfit trả về là object nhẹ từ `publicScoredOutfit`, không tạo bản ghi `Outfit` trong database. Chỉ khi user bấm `Lưu outfit` thì mới gọi `/api/recommendation/save`.

### 6.3. Ghi nhận phản hồi cá nhân

```http
POST /api/recommendation/feedback
```

Body gồm `itemIds`, `occasion`, `feedbackType`, `reason`, `rating` và `target`. Backend chỉ chấp nhận `like`, `dislike`, `rating`; rating phải là số nguyên 1–5 và item phải thuộc user hiện tại. Response `201` trả profile cá nhân hóa mới để frontend cập nhật ngay.

Khi user bấm đổi món, backend cũng lưu một event `replace` cho item bị thay. Event này có trọng số nhẹ hơn phản hồi không hợp trực tiếp.

### 6.4. Lưu outfit

```http
POST /api/recommendation/save
```

Backend kiểm tra các item thuộc user hiện tại rồi tạo `Outfit`.

### 6.5. Lấy lịch sử outfit

```http
GET /api/recommendation/history
```

Trả về danh sách outfit đã lưu, có populate item.

### 6.6. Đánh dấu outfit yêu thích

```http
PUT /api/recommendation/history/:id/favorite
```

Cập nhật trạng thái yêu thích của outfit.

### 6.7. Đánh dấu đã mặc

```http
PUT /api/recommendation/history/:id/worn
```

Backend cập nhật:

- `Outfit.wornDate`
- `WardrobeItem.last_worn_date`
- Tạo `WearLog`

### 6.8. Xóa outfit lịch sử

```http
DELETE /api/recommendation/history/:id
```

Xóa outfit đã lưu của user hiện tại.

### 6.9. API thời tiết liên quan

```http
GET /api/weather/current
```

Endpoint này được khai báo trong `backend/src/routes/weather.routes.js` và dùng `backend/src/controllers/weather.controller.js` để gọi `fetchCurrentWeather` từ `backend/src/services/weatherClient.js`.

Frontend `frontend/src/context/WeatherContext.jsx` gọi endpoint này với query `city`, `label`, `lat`, `lon` để lấy thời tiết hiện tại cho sidebar, Dashboard và trang Outfit. Trang Outfit cũng gửi `weatherCity`, `weatherLat`, `weatherLon` vào `/api/recommendation/generate`; backend có thể tự lấy lại thời tiết nếu cần.

## 7. Pipeline tạo outfit

Backend xử lý chính trong `generateRecommendationPayload`.

### 7.1. Bước 1: Lấy dữ liệu nền

Backend lấy:

- User hiện tại.
- Toàn bộ item trong tủ của user.
- 10 outfit gần nhất để tránh lặp.
- Profile cá nhân hóa từ feedback, WearLog có rating, item yêu thích và StyleProfile.
- Thời tiết hiện tại.
- Ngữ cảnh phong thủy nếu bật.

Nếu user có ít hơn 2 món đồ, backend trả lỗi yêu cầu thêm đồ.

### 7.2. Bước 2: Suy luận ngữ cảnh

Hàm `inferOccasionProfile(occasion, customOccasion)` đọc dịp và ngữ cảnh người dùng nhập để suy luận:

- Ngữ cảnh chính, ví dụ sport, beach, formal, party, date, casual.
- Subtype, ví dụ đá bóng, chạy bộ, tiệc công ty, đi biển.
- Mức strict, tức độ nghiêm ngặt của rule.
- Nhóm item kỳ vọng.

Ví dụ:

- `Đi đá bóng` được hiểu là nhóm thể thao.
- `Tiệc công ty` nghiêng về formal/party.
- `Đi biển` ưu tiên quần short, áo thoáng.
- `Phỏng vấn` ưu tiên formal, tránh đồ quá nổi bật.

### 7.3. Bước 3: Tạo candidate

Backend chia item thành nhóm:

- Phần trên: `Tops`, `Outerwear`, `Ao`, `Khoac`.
- Phần dưới: `Bottoms`, `Dresses`, `Quan`, `Vay`.
- Giày: `Shoes`, `Giay`.

Sau đó ghép các tổ hợp có thể dùng được. Mỗi tổ hợp được chấm điểm riêng.

Nếu tủ đồ thiếu một nhóm, backend có fallback để vẫn cố gắng tạo outfit từ dữ liệu hiện có, nhưng rule engine sẽ phản ánh nếu outfit chưa thật sự tối ưu.

### 7.4. Bước 4: Rule engine

Rule engine nằm trong `evaluateRuleEngine`.

Các rule hiện có:

- Trời nóng tránh áo khoác dày hoặc item có `warmth_level` cao.
- Đi biển ưu tiên quần short, áo thoáng và tránh outerwear nặng.
- Công sở/phỏng vấn tránh quần short và đồ quá nổi bật.
- Tiệc tùng ưu tiên màu hài hòa, form gọn, tránh quá luộm thuộm.
- Hẹn hò ưu tiên màu hài hòa và outfit gọn.
- Mưa tránh giày sáng màu.
- Thể thao ưu tiên đồ thoáng, dễ vận động, phù hợp hoạt động.

Rule engine trả về:

- `adjustment`: điểm cộng/trừ.
- `notes`: ghi chú giải thích rule.

### 7.5. Bước 5: Scoring

Mỗi candidate có các điểm:

- `colorScore`: độ hài hòa màu.
- `occasionScore`: độ hợp dịp.
- `weatherScore`: độ hợp thời tiết.
- `recencyScore`: độ mới, tránh mặc lại món vừa mặc.
- `fengShuiScore`: điểm phong thủy nếu bật.
- `personalizationAdjustment`: điều chỉnh có giới hạn theo tín hiệu gu; bằng 0 khi chưa có bằng chứng.
- `totalScore`: điểm tổng.

Khi không bật phong thủy, trọng số tập trung vào dịp, thời tiết, màu và độ mới.

Khi bật phong thủy, điểm phong thủy được đưa vào nhưng không vượt qua các ràng buộc thực tế như thời tiết và dịp mặc.

Trong code hiện tại, `scoreFengShuiOutfit(top, bottom, shoes, fengShuiContext)` trả về trực tiếp một số điểm. `buildScores` chuẩn hóa từng thành phần bằng `safeScore`, gồm điểm màu, điểm dịp, điểm thời tiết, điểm độ mới, điểm phong thủy, `boost` và `penalty` từ rule engine. Nếu dữ liệu đầu vào làm một thành phần không hợp lệ, backend dùng điểm mặc định an toàn trước khi tính `totalScore`.

Ngoài ra, `sanitizeScores` được dùng trước khi trả outfit về frontend và trước khi lưu outfit vào lịch sử. Nếu provider AI viết câu giải thích có chứa `NaN/100`, backend bỏ câu đó và tự tạo lại câu giải thích bằng `makeExplanation`; frontend cũng có lớp `cleanExplanation` để làm sạch chuỗi cũ nếu người dùng đang xem response từ phiên trước. Nhờ vậy UI không còn rơi vào trạng thái `0`, `--` hoặc `NaN/100` khi bật gợi ý phong thủy.

Với phong thủy, backend không cộng điểm mạnh chỉ vì item thuộc nhóm màu rộng như `Trung tinh` hoặc `Sang mau`. Hàm `scoreFengShuiItem` trong `backend/src/services/fengShui.service.js` chuẩn hóa dấu tiếng Việt trước khi so khớp, ưu tiên mạnh khi metadata/mô tả/tag có màu khuyến nghị cụ thể như `xanh lá`, `xanh rêu`, `xanh dương`. Nếu tủ đồ không có màu khớp trực tiếp, hệ thống chỉ cộng nhẹ cho tông màu an toàn và câu giải thích sẽ nói rõ đây là phương án cân bằng do tủ đồ còn thiếu màu hợp mệnh, không diễn giải quá mức rằng outfit rất hợp phong thủy.

### 7.6. Bước 6: Groq hoặc fallback scoring

Nếu có Groq API key, backend gửi danh sách candidate đã chấm điểm sang Groq. Prompt yêu cầu Groq chỉ chọn trong candidate có sẵn và trả JSON gồm:

- `index`: candidate được chọn.
- `explanation`: giải thích tiếng Việt có dấu.

Nếu Groq lỗi, hết hạn mức hoặc không có key, backend dùng candidate có `totalScore` cao nhất từ scoring nội bộ.

Thiết kế này giúp chức năng vẫn dùng được trong demo ngay cả khi provider AI không ổn định.

## 8. Luồng frontend

Trang `Recommendation.jsx` có các phần chính:

- Header chức năng Stylist AI.
- Khu vực nhập ngữ cảnh.
- Chip chọn dịp nhanh.
- Chip chi tiết theo từng dịp.
- Tùy chọn phong thủy.
- Chip thời tiết.
- Khu vực hiển thị outfit đề xuất.
- Khu vực giải thích và điểm.
- Nút lưu outfit.
- Nút đánh dấu mặc hôm nay.
- Liên kết sang lịch sử outfit.

Khi người dùng bấm `Tạo gợi ý`:

1. Frontend xác định dịp cuối cùng từ chip hoặc input.
2. Frontend lấy thông tin thời tiết hiện tại từ hook `useWeather`.
3. Frontend gửi body sang `/api/recommendation/generate`.
4. Frontend nhận outfit và render.
5. Người dùng có thể lưu hoặc đánh dấu mặc hôm nay.

Trong lúc người dùng chưa bấm `Lưu outfit`, kết quả vẫn chỉ là trạng thái tạm ở frontend. `Recommendation.jsx` lưu trạng thái này vào `sessionStorage` với key dạng:

```text
ai-stylist:recommendation-draft:<userId>
```

Draft gồm các phần đủ để dựng lại màn hình đang xem:

- `outfit`, `source`, `weather`, `fengShui`.
- `occasion`, `customOccasion`.
- `useFengShui`, `fengShuiDate`, `fengShuiGoal`.
- `message`, `error`, `errorAction`.

Thiết kế này giúp trải nghiệm không bị mất khi người dùng lỡ bấm sang trang khác rồi quay lại `Outfit`, nhưng vẫn không tự ghi dữ liệu vào MongoDB. Chỉ khi người dùng bấm `Lưu outfit` thì backend mới tạo bản ghi `Outfit`; còn draft trong `sessionStorage` chỉ tồn tại trong tab trình duyệt hiện tại.

### 8.1. Luồng đổi món trong outfit

Sau khi outfit được render, mỗi item card trong `Recommendation.jsx` có nút thay thế theo vai trò:

- `Đổi áo` cho `outfit.top`.
- `Đổi quần` cho `outfit.bottom`.
- `Đổi giày` cho `outfit.shoes` nếu outfit có giày.
- `Đổi món chưa hợp` trong khung giải thích. Đây là hành động để hệ thống tự tìm món có điểm phù hợp thấp nhất trong outfit hiện tại và đổi sang phương án tốt hơn nếu có.

Các state frontend liên quan:

| State | Vai trò |
| --- | --- |
| `outfit` | Outfit hiện tại đang hiển thị. Khi đổi món thành công, state này được thay bằng outfit mới. |
| `source` | Nguồn gợi ý, hiện route đổi món trả `scoring`. |
| `weather` | Thời tiết dùng để giải thích và chấm điểm outfit. |
| `fengShui` | Context phong thủy nếu người dùng bật. |
| `replacingTarget` | Vai trò đang đổi, dùng để khóa nút và hiển thị loading riêng cho nút đó. |

Hàm frontend chính:

```js
replaceOutfitItem(target)
```

Hàm này gửi request đến:

```http
POST /api/recommendation/replace
```

Frontend gửi `currentItemIds` lấy từ outfit đang hiển thị. Sau khi backend trả kết quả, frontend cập nhật:

- `setOutfit(res.data.outfit)`
- `setSource(res.data.source || 'scoring')`
- `setWeather(res.data.weather || currentWeather || null)`
- `setFengShui(res.data.fengShui || null)`
- `setMessage(res.data.message || 'Đã đổi món trong outfit.')`

Thiết kế này giữ đúng nguyên tắc: đổi món chỉ thay outfit đang xem, chưa tự động lưu vào database. User vẫn quyết định lưu bằng nút `Lưu outfit`.

### 8.2. Luồng phản hồi và hiển thị cá nhân hóa

Khu vực giải thích outfit có nút `Hợp gu`, `Chưa hợp` và đánh giá 1–5 sao. Khi gửi thành công, frontend giữ profile trong draft `sessionStorage`, hiển thị số phản hồi đã học và badge `Gu cá nhân +N/-N` nếu candidate có điều chỉnh score. Đây là thông tin minh bạch để user hiểu vì sao kết quả được ưu tiên hơn, không phải khẳng định AI đã tự học không kiểm soát.

## 9. Phong thủy trong gợi ý outfit

Phong thủy là chế độ tùy chọn. Backend không để AI tự tính âm lịch hay can chi. Thay vào đó, `fengShui.service.js` tự tính trước:

- Mệnh theo năm sinh.
- Màu hợp theo ngũ hành.
- Màu nên tránh.
- Âm lịch và can chi ngày nếu có ngày cụ thể.
- Mục tiêu như cân bằng, tài lộc, tự tin, tình cảm, may mắn.

Sau đó kết quả đã tính được đưa vào scoring và prompt giải thích.

Cách này giúp:

- Tránh AI tính sai lịch âm.
- Dễ bảo vệ khi demo đồ án.
- Dữ liệu phong thủy nhất quán hơn.

## 10. Thời tiết trong gợi ý outfit

Thời tiết được lấy qua `weatherClient.js`.

Backend chuẩn hóa thời tiết thành:

- Nhiệt độ.
- Cảm nhận thực tế.
- Mô tả tiếng Việt.
- Cờ logic như `isHot`, `isWarm`, `isCool`, `isRain`, `isStorm`, `isCloudy`, `isNight`.

Các cờ này được rule engine sử dụng. Ví dụ:

- `isHot`: tránh áo khoác dày, ưu tiên chất liệu thoáng.
- `isRain`: tránh giày sáng màu, ưu tiên item dễ di chuyển.
- `isCool`: có thể chấp nhận lớp ngoài nhẹ.
- `isNight`: UI có thể chuyển sang nền tối sang trọng.

## 10.1. Rule thể thao chi tiết

Trang Outfit cho phép người dùng chọn dịp nhanh như `Thể thao` và nhập hoặc chọn chi tiết như `Đá bóng`, `Chạy bộ`, `Gym`, `Chạy marathon`. Backend suy luận ngữ cảnh bằng `inferOccasionProfile(occasion, customOccasion)` trong `backend/src/controllers/recommendation.controller.js`.

Với `Đá bóng`, hệ thống xử lý nghiêm hơn thể thao chung nhưng không chặn tuyệt đối mọi phương án tạm. Lý do là trong thực tế, nếu tủ đồ còn ít, áo ngắn tay thoáng và quần short vẫn có thể dùng tạm cho vận động nhẹ. Tuy nhiên hệ thống không được xem phương án này là outfit đá bóng tối ưu.

Các helper chính:

- `isFootballSpecializedTop(item)`: nhận diện áo đá bóng, áo bóng đá, jersey, training, mesh, polyester, dri-fit.
- `isFootballSpecializedBottom(item)`: nhận diện quần short đá bóng hoặc quần thể thao có dấu hiệu phù hợp đá bóng.
- `isFootballShoe(item)`: nhận diện giày đá bóng/futsal, giày đinh, TF, IC hoặc các tag liên quan mặt sân.
- `isFootballFallbackTop(item)`: cho phép áo ngắn tay/áo thun thoáng, không phải áo khoác hoặc đồ công sở.
- `isFootballFallbackBottom(item)`: cho phép quần short gọn, không phải đồ formal.
- `hasFootballKitGap(top, bottom, shoes)`: xác định outfit còn thiếu đồ đá bóng chuyên dụng.

Nếu outfit đá bóng chỉ đạt mức phương án tạm, backend:

- Không chấm điểm tuyệt đối.
- Giới hạn `totalScore` tối đa 82.
- Thêm `wishlistAdvice` vào response.
- Câu giải thích nói rõ set hiện tại ngắn gọn, thoáng, có thể vận động, nhưng nên mua thêm đồ đá bóng chuyên dụng để tốt và an toàn hơn.

Nếu tủ đồ không có cả phương án tạm đủ tối thiểu, backend trả HTTP `400` với thông báo giải thích rõ thiếu gì và kèm:

```json
{
  "wishlistGoal": "sport",
  "wishlistDetail": "football",
  "wishlistMode": "ai"
}
```

Frontend `Recommendation.jsx` dùng dữ liệu này để hiển thị nút `Xem gợi ý cần mua`, chuyển người dùng sang:

```text
/wishlist?goal=sport&mode=ai&detail=football
```

Ngoài dữ liệu backend, frontend còn có lớp fallback trong `footballWishlistAdviceFor(outfit, occasion, customOccasion)`. Lớp này dùng `occasion`, `customOccasion` và metadata item trong outfit để nhận diện trường hợp đá bóng nhưng thiếu áo đá bóng/áo training, quần short thể thao chuyên dụng hoặc giày đá bóng/futsal. Nhờ vậy banner vẫn xuất hiện ổn định ngay cả khi phần giải thích AI đã nói đúng nhưng object `wishlistAdvice` không có trong response cũ.

Nhờ vậy hệ thống không cố gợi ý outfit sai bối cảnh khi tủ đồ thiếu món chuyên dụng. Người dùng vẫn có outfit tạm nếu tủ đồ ít, nhưng được dẫn sang trang `Cần mua` để xem các món nên mua ngoài đời, sau đó upload lại vào tủ đồ như quy trình bình thường.

## 11. Lịch sử outfit và mặc hôm nay

Sau khi có outfit, người dùng có thể:

- Lưu outfit vào lịch sử.
- Đánh dấu outfit đã mặc hôm nay.
- Vào trang lịch sử để xem lại.
- Đánh dấu yêu thích.
- Xóa outfit lịch sử.

Khi đánh dấu đã mặc, backend cập nhật `last_worn_date` cho item. Đây là dữ liệu quan trọng để:

- Tránh gợi ý lại món vừa mặc.
- Gợi ý món lâu chưa mặc.
- Tăng độ chính xác cho lịch mặc và dọn tủ.

## 12. Biểu đồ tuần tự: tạo gợi ý outfit

```plantuml
@startuml
actor User as U
participant "Recommendation.jsx" as FE
participant "recommendation.routes.js" as Route
participant "recommendation.controller.js" as Controller
database "MongoDB\nWardrobeItem/User/Outfit" as DB
participant "weatherClient.js" as Weather
participant "fengShui.service.js" as FengShui
participant "groqClient.js" as Groq

U -> FE: Chọn dịp hoặc nhập ngữ cảnh
U -> FE: Bấm Tạo gợi ý
FE -> Route: POST /api/recommendation/generate
Route -> Controller: generateRecommendation(req, res)
Controller -> DB: Lấy user, wardrobe items, recent outfits
DB --> Controller: dữ liệu nền
Controller -> Weather: fetchCurrentWeather()
Weather --> Controller: weather normalized
alt bật phong thủy
  Controller -> FengShui: buildFengShuiContext()
  FengShui --> Controller: mệnh, màu hợp, can chi ngày
end
Controller -> Controller: inferOccasionProfile()
Controller -> Controller: buildCandidates()
Controller -> Controller: evaluateRuleEngine()
Controller -> Controller: buildScores()
alt có Groq key và gọi thành công
  Controller -> Groq: gửi candidate đã chấm điểm
  Groq --> Controller: index, explanation
else Groq lỗi hoặc không có key
  Controller -> Controller: chọn candidate điểm cao nhất
end
Controller --> Route: outfit, scores, weather, fengShui
Route --> FE: JSON response
FE --> U: Hiển thị outfit và lý do gợi ý
@enduml
```

## 13. Biểu đồ tuần tự: lưu outfit và đánh dấu mặc hôm nay

```plantuml
@startuml
actor User as U
participant "Recommendation.jsx" as FE
participant "recommendation.controller.js" as Controller
database "MongoDB\nOutfit" as OutfitDB
database "MongoDB\nWardrobeItem" as ItemDB
database "MongoDB\nWearLog" as WearLogDB

U -> FE: Bấm Lưu outfit
FE -> Controller: POST /api/recommendation/save
Controller -> ItemDB: Kiểm tra item thuộc user
ItemDB --> Controller: items hợp lệ
Controller -> OutfitDB: Tạo Outfit
OutfitDB --> Controller: outfit đã lưu
Controller --> FE: outfit
FE --> U: Báo đã lưu outfit

U -> FE: Bấm Mặc hôm nay
FE -> Controller: POST /api/wear-logs hoặc PUT /api/recommendation/history/:id/worn
Controller -> OutfitDB: Cập nhật wornDate nếu có outfitId
Controller -> ItemDB: Cập nhật last_worn_date cho item
Controller -> WearLogDB: Tạo log mặc đồ
Controller --> FE: kết quả
FE --> U: Báo đã ghi lịch sử mặc
@enduml
```

## 14. Biểu đồ tuần tự: đổi món trong outfit

```plantuml
@startuml
actor User
participant "Recommendation.jsx" as FE
participant "recommendation.routes.js" as Route
participant "recommendation.controller.js" as Controller
database "WardrobeItem" as ItemDB
database "Outfit" as OutfitDB
participant "weatherClient.js" as Weather
participant "fengShui.service.js" as FengShui

User -> FE: Bấm Đổi áo / Đổi quần / Đổi giày / Đổi món chưa hợp
FE -> FE: Lấy currentItemIds từ outfit đang hiển thị
FE -> Route: POST /api/recommendation/replace
Route -> Controller: replaceRecommendationItem(req, res)
Controller -> ItemDB: find({ userId })
Controller -> ItemDB: find({ userId, _id: { $in: currentIds } })
Controller -> OutfitDB: find({ userId }).sort(createdAt desc).limit(10)
Controller -> Weather: fetchCurrentWeather(...)
Controller -> FengShui: buildFengShuiContext(...)
Controller -> Controller: resolveReplacementTarget(...)
Controller -> Controller: buildReplacementCandidates(...)
Controller -> Controller: buildScores(...) + applyDiversity(...)
Controller --> FE: outfit mới, weather, fengShui, replacedTarget
FE -> FE: setOutfit(outfit mới)
FE --> User: Hiển thị outfit đã đổi và lý do mới
@enduml
```

## 15. Các tình huống lỗi và fallback

### 15.1. Tủ đồ quá ít

Nếu user có ít hơn 2 món đồ, backend trả lỗi yêu cầu thêm đồ trước khi gợi ý.

### 15.2. Không có combo hợp lý

Nếu rule engine không tìm được candidate đủ điểm, backend trả thông báo để người dùng bổ sung tủ đồ.

### 15.3. Groq lỗi hoặc hết hạn mức

Backend fallback sang scoring nội bộ. Người dùng vẫn nhận outfit thay vì bị dừng chức năng.

### 15.4. Thời tiết lỗi

Nếu thời tiết không lấy được, hệ thống vẫn có thể dùng dữ liệu mặc định hoặc dữ liệu hiện có từ frontend. Rule thời tiết khi đó giảm độ chính xác nhưng không làm sập luồng.

### 15.5. Ngữ cảnh quá chung chung

Nếu người dùng chỉ chọn `Tiệc tùng` hoặc `Thể thao` mà không nhập chi tiết, hệ thống gợi ý theo rule chung. Nếu người dùng nhập rõ hơn như `tiệc công ty`, `đi đá bóng`, `chạy bộ`, kết quả sẽ sát hơn.

### 15.6. Không có món thay thế phù hợp

Khi đổi món, nếu backend không tìm được item cùng vai trò đủ phù hợp với outfit hiện tại, API trả lỗi `400` với thông báo:

```text
Chưa có áo/quần/váy/giày khác đủ phù hợp để thay. Hãy thêm món đúng mùa, đúng dịp hoặc cập nhật metadata tủ đồ.
```

Trường hợp này không phải lỗi hệ thống. Đây là phản hồi có chủ đích để tránh việc đổi bừa sang món sai dịp, sai thời tiết hoặc sai rule.

## 16. Checklist test chức năng

Nên test các trường hợp sau:

- Tạo gợi ý với dịp `Hằng ngày`.
- Tạo gợi ý với dịp `Công sở`.
- Tạo gợi ý với dịp `Hẹn hò`.
- Tạo gợi ý với dịp `Tiệc tùng` và nhập thêm `tiệc công ty`.
- Tạo gợi ý với dịp `Thể thao` và nhập thêm `đi đá bóng`.
- Với tủ đồ ít hoặc thiếu đồ bóng đá chuyên dụng, kiểm tra phần giải thích có nói rõ outfit hiện tại chỉ là phương án thoáng/gọn dùng tạm.
- Với outfit `Đá bóng` thiếu giày, áo hoặc quần chuyên dụng, kiểm tra banner `Nên bổ sung đồ đá bóng chuyên dụng` xuất hiện dưới tiêu đề `Trang phục đề xuất`.
- Bấm `Xem gợi ý cần mua` từ Outfit, kiểm tra URL chuyển sang `/wishlist?goal=sport&mode=ai&detail=football`.
- Sau khi tạo outfit nhưng chưa lưu, chuyển sang trang khác rồi quay lại `Outfit`, kiểm tra outfit, dịp đã chọn, thời tiết/phong thủy và thông báo vẫn được khôi phục từ draft.
- Tạo gợi ý khi trời nóng để kiểm tra có tránh áo khoác dày không.
- Tạo gợi ý khi bật phong thủy để kiểm tra có chip mệnh/màu hợp không.
- Lưu outfit.
- Đánh dấu mặc hôm nay.
- Vào lịch sử outfit xem outfit đã lưu.
- Đánh dấu yêu thích trong lịch sử.
- Xóa outfit lịch sử.
- Tắt Groq key hoặc để Groq lỗi để kiểm tra fallback scoring.
- Sau khi tạo outfit, bấm `Đổi áo`, kiểm tra món phần trên thay đổi và lý do cập nhật.
- Sau khi tạo outfit, bấm `Đổi quần`, kiểm tra phần dưới thay đổi và điểm được tính lại.
- Nếu outfit có giày, bấm `Đổi giày`, kiểm tra chỉ giày thay đổi.
- Bấm `Đổi món chưa hợp`, kiểm tra backend tự chọn vai trò cần đổi dựa trên điểm phù hợp thấp nhất.
- Test trường hợp tủ đồ không có món thay thế cùng loại, kiểm tra hệ thống báo thiếu món thay vì đổi sai.
- Sau khi đổi món, bấm `Lưu outfit`, kiểm tra outfit mới được lưu vào lịch sử.
- Bấm `Hợp gu`, `Chưa hợp` và đánh giá 1–5 sao; kiểm tra response ghi nhận phản hồi và hiển thị thông báo thành công.
- Sau ít nhất hai bằng chứng, tạo lại gợi ý và kiểm tra profile chuyển sang `Cá nhân hóa đang hoạt động`; badge gu cá nhân chỉ điều chỉnh score có giới hạn, không làm outfit vi phạm rule dịp/thời tiết.

## 17. Đánh giá thiết kế hiện tại

Điểm mạnh:

- Không phụ thuộc hoàn toàn vào AI.
- Có rule engine rõ ràng để bảo vệ logic đồ án.
- Có fallback khi provider lỗi.
- Dùng dữ liệu thật từ tủ đồ, thời tiết, hồ sơ và lịch sử mặc.
- Có thể giải thích vì sao outfit được chọn.
- Có thể đổi từng món trong outfit mà vẫn đi qua rule engine backend.
- Phù hợp monolith nhẹ, không cần service AI local nặng.

Điểm cần lưu ý:

- Chất lượng gợi ý phụ thuộc mạnh vào metadata item.
- Nếu tủ đồ quá ít hoặc thiếu category, outfit có thể bị lặp.
- Nếu chỉ có một áo hoặc một quần phù hợp, chức năng đổi món sẽ báo không có phương án thay thế.
- Groq chỉ hỗ trợ giải thích/chọn candidate, không sinh ảnh outfit.
- Rule engine cần tiếp tục bổ sung theo tình huống thực tế.

## 18. Hướng mở rộng

Các hướng mở rộng hợp lý:

- Tăng rule chi tiết theo từng subtype, ví dụ đá bóng, gym, chạy bộ, tiệc cưới, tiệc công ty.
- Thêm phản hồi sau khi mặc để học sở thích user.
- Ưu tiên item theo mức yêu thích.
- Gợi ý nhiều outfit thay vì chỉ một outfit.
- Thêm lý do “không đủ đồ phù hợp” khi tủ đồ thiếu item đúng ngữ cảnh.
- Kết nối với Wishlist để gợi ý món nên mua khi không đủ đồ.
- Cho user chọn mức trang trọng, mức nổi bật và mức thoải mái trước khi tạo outfit.
