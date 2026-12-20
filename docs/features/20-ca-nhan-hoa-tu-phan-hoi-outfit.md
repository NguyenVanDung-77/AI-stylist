# 20. Cá nhân hóa gợi ý outfit từ phản hồi

## 1. Mục tiêu chức năng

Gợi ý outfit ban đầu dựa vào dữ liệu khách quan: dịp mặc, thời tiết, metadata trang phục, màu sắc, lịch sử mặc và rule engine. Những yếu tố này giúp outfit hợp lý, nhưng chưa chắc đã đúng gu của một người cụ thể.

Chức năng cá nhân hóa từ phản hồi cho phép người dùng nói trực tiếp với hệ thống rằng outfit vừa gợi ý có hợp gu hay không. Người dùng có thể chọn **Hợp gu**, **Chưa hợp** kèm lý do, hoặc đánh giá từ 1 đến 5 sao. Backend lưu các tín hiệu này và dùng chúng để điều chỉnh nhẹ thứ tự ưu tiên ở những gợi ý tiếp theo.

Mục tiêu không phải huấn luyện một mô hình machine learning riêng. Project sử dụng affinity scoring có kiểm soát: dễ giải thích, chạy nhẹ, dùng chính dữ liệu người dùng sở hữu và không cần dịch vụ AI mới.

## 2. Phạm vi hiện tại

### 2.1. Tín hiệu được dùng

Service cá nhân hóa tổng hợp các dữ liệu sau:

| Nguồn | Cách đóng góp |
| --- | --- |
| `RecommendationFeedback` | Like, dislike, rating và event thay món cho outfit. Đây là tín hiệu trực tiếp nhất. |
| `WearLog` có `rating` | Điểm hài lòng sau khi mặc thực tế. |
| `WardrobeItem.isFavorite` | Món được yêu thích nhận một tín hiệu dương nhẹ. |
| `StyleProfile` | Style, màu và fit người dùng đã khai báo thích hoặc tránh. |

Các tín hiệu được quy về affinity cho sáu nhóm thuộc tính: `style`, `color_family`, `fit`, `category`, `season` và `occasion`. Service cũng lưu affinity theo từng item để một món từng nhận phản hồi tích cực/tiêu cực có thể ảnh hưởng phù hợp hơn.

### 2.2. Tương tác người dùng hiện có

- Bấm **Hợp gu**: ghi tín hiệu tích cực cho outfit.
- Bấm **Chưa hợp**: chọn một trong các lý do quá nóng/không thoải mái, chưa đúng dịp, không đúng phong cách, không thích màu hoặc lý do khác.
- Bấm từ 1 đến 5 sao: ghi rating cho outfit vừa xem.
- Bấm đổi áo, quần, giày hoặc món chưa hợp: backend tự ghi event `replace` cho món đã bị thay.
- Sau khi gửi phản hồi, frontend nhận profile mới và cập nhật phần “Cá nhân hóa đang hoạt động” ngay trên màn hình.

### 2.3. Các nguyên tắc bảo vệ chất lượng gợi ý

- Phản hồi không thay thế rule cứng về thời tiết, dịp và cấu trúc outfit.
- Score cá nhân hóa chỉ được cộng/trừ tối đa từ `-18` đến `+18`.
- Tổng điểm sau điều chỉnh vẫn bị chặn trong khoảng `0–100`.
- Profile chỉ được coi là `active` khi có ít nhất 2 bằng chứng; điều này tránh kết luận quá sớm từ một lần bấm.
- Không gửi toàn bộ lịch sử phản hồi sang Groq để “học”; data được xử lý trong backend trước.

## 3. Các file liên quan

| File | Vai trò |
| --- | --- |
| `frontend/src/pages/Recommendation.jsx` | Nút Hợp gu/Chưa hợp, chọn lý do, sao đánh giá, thông báo sau khi lưu và khối hiển thị profile. |
| `backend/src/routes/recommendation.routes.js` | Khai báo `POST /feedback`. |
| `backend/src/controllers/recommendation.controller.js` | Kiểm tra payload, xác minh item thuộc user, ghi feedback, trả profile; ghi event replace khi đổi món. |
| `backend/src/services/personalization.service.js` | Tổng hợp nguồn dữ liệu thành affinity và điều chỉnh điểm candidate. |
| `backend/src/models/RecommendationFeedback.js` | Schema lưu phản hồi. |
| `backend/src/models/Outfit.js` | Lưu `personalizationAdjustment` và `personalizationNotes` khi outfit được lưu. |
| `backend/src/models/WearLog.js` | Cung cấp rating sau khi mặc. |
| `backend/src/models/WardrobeItem.js` | Cung cấp item yêu thích và các metadata để tính affinity. |
| `backend/src/models/StyleProfile.js` | Cung cấp preference/avoidance đã khai báo. |

## 4. Mô hình dữ liệu `RecommendationFeedback`

Collection này được index theo `{ userId, createdAt: -1 }` để đọc các phản hồi gần nhất của từng user hiệu quả hơn.

| Trường | Kiểu | Ý nghĩa |
| --- | --- | --- |
| `userId` | `String` | Chủ sở hữu phản hồi. |
| `itemIds` | `ObjectId[]` tham chiếu `WardrobeItem` | Các món thuộc outfit mà người dùng đang đánh giá. |
| `occasion` | `String` | Dịp/ngữ cảnh tại thời điểm tạo outfit. |
| `feedbackType` | `like`, `dislike`, `rating`, `replace` | Loại tín hiệu. `replace` chỉ được backend ghi khi đổi món. |
| `reason` | enum | Lý do chưa hợp: `too_hot`, `wrong_occasion`, `not_my_style`, `color_not_preferred`, `other` hoặc rỗng. |
| `rating` | `Number` 1–5 | Chỉ dùng với `feedbackType = rating`. |
| `target` | enum | Vai trò bị thay: `top`, `bottom`, `shoes`, `similar` hoặc rỗng. |
| `createdAt` | `Date` | Thời điểm nhận phản hồi. |

Không lưu nội dung tự do dài hoặc dữ liệu nhạy cảm trong phiên bản hiện tại. Enum giúp dữ liệu nhất quán để scoring có thể diễn giải được.

## 5. API ghi nhận phản hồi

### 5.1. Endpoint

```http
POST /api/recommendation/feedback
Authorization: Bearer <jwt>
Content-Type: application/json
```

Ví dụ phản hồi hợp gu:

```json
{
  "itemIds": ["<top-id>", "<bottom-id>"],
  "occasion": "Hang ngay",
  "feedbackType": "like"
}
```

Ví dụ phản hồi chưa hợp do phong cách:

```json
{
  "itemIds": ["<top-id>", "<bottom-id>", "<shoes-id>"],
  "occasion": "Di choi",
  "feedbackType": "dislike",
  "reason": "not_my_style"
}
```

Ví dụ đánh giá sao:

```json
{
  "itemIds": ["<top-id>", "<bottom-id>"],
  "occasion": "Cong so",
  "feedbackType": "rating",
  "rating": 4
}
```

### 5.2. Kiểm tra ở controller

`recordRecommendationFeedback` thực hiện các kiểm tra trước khi ghi database:

1. `feedbackType` từ client chỉ được là `like`, `dislike` hoặc `rating`. Client không thể tự gửi `replace`.
2. Payload cần tối thiểu 2 `itemIds`, tương ứng ít nhất phần trên và phần dưới của outfit.
3. `reason` phải thuộc danh sách enum hợp lệ.
4. Rating, nếu có, là số nguyên từ 1 đến 5.
5. Backend query các id item kèm điều kiện `userId` hiện tại. Nếu không đủ hai item thuộc tủ của user, request bị từ chối.
6. `occasion` được cắt tối đa 120 ký tự trước khi lưu.
7. Sau khi lưu, backend tạo lại public personalization profile và trả ngay về frontend với HTTP `201`.

Nhờ bước 5, một user không thể gửi id của item người khác để làm nhiễu profile của họ hoặc ghi phản hồi cho dữ liệu ngoài tủ của mình.

### 5.3. Response thành công

```json
{
  "message": "Đã ghi nhận phản hồi để điều chỉnh các gợi ý tiếp theo.",
  "personalization": {
    "active": true,
    "evidenceCount": 3,
    "feedbackCount": 2,
    "wearRatingCount": 1,
    "summary": "Đang học từ 3 phản hồi: ưu tiên phong cách Casual; thiên về màu Trung tinh.",
    "topPreferences": {},
    "topAvoidances": {}
  }
}
```

Response công khai chỉ chứa phần tóm tắt và xu hướng; affinity score chi tiết của từng item không cần gửi về browser.

## 6. Cách service tạo profile cá nhân hóa

`getPersonalizationProfile(userId)` đọc song song tối đa:

- 160 `RecommendationFeedback` mới nhất;
- 160 `WearLog` có rating mới nhất;
- toàn bộ item yêu thích của user, nhưng chỉ lấy các field cần để scoring;
- một `StyleProfile` của user.

Trọng số hiện tại được thiết kế để tín hiệu trực tiếp có ảnh hưởng mạnh hơn thông tin khai báo:

| Nguồn | Trọng số cơ bản |
| --- | --- |
| Like | `+3.2` |
| Dislike | `-3.2` |
| Replace | `-1.4` |
| Rating | `(rating - 3) × 1.65` |
| WearLog rating | `(rating - 3) × 0.85` |
| Item yêu thích | `+0.55` |
| StyleProfile thích/tránh | Từ `+0.8` đến `+1.1` hoặc giá trị âm tương ứng |

Affinities không dùng trực tiếp giá trị thô vô hạn. Trước khi áp vào candidate, mỗi giá trị được nén bằng hàm `tanh`, do đó việc bấm nhiều lần không làm score tăng/giảm mất kiểm soát.

Độ tin cậy (`confidence`) tăng dần theo số bằng chứng, bắt đầu ở mức thấp và tối đa là 1. Profile `active` từ 2 bằng chứng, nhưng vẫn có thể trả summary ngay khi có dữ liệu ít hơn để UI giải thích đúng trạng thái.

## 7. Điều chỉnh score khi tạo outfit

Trong quá trình tạo candidate, recommendation controller vẫn thực hiện rule và scoring nền trước: màu sắc, dịp, thời tiết, độ mới, phong thủy. Sau đó `applyPersonalization(scores, items, occasion, profile)` mới tính điều chỉnh từ item affinity, thuộc tính outfit và occasion affinity.

Các trọng số thuộc tính hiện tại ưu tiên style và màu nhiều hơn các nhóm khác:

| Thuộc tính | Trọng số |
| --- | --- |
| `style` | `3.2` |
| `color_family` | `2.4` |
| `fit` | `1.5` |
| `occasion` | `1.5` |
| `category` | `1.1` |
| `season` | `0.7` |

Kết quả được gắn vào `scores` dưới hai field:

- `personalizationAdjustment`: số nguyên trong khoảng `-18..18`.
- `personalizationNotes`: câu giải thích ngắn khi hệ thống có xu hướng style đủ rõ, ví dụ ưu tiên hoặc giảm điểm cho một phong cách.

Sau đó `totalScore` mới được cộng phần điều chỉnh và chặn vào `0..100`. Vì xử lý nằm sau scoring nền, có thể xem cá nhân hóa như cơ chế sắp xếp lại các ứng viên đã hợp lệ chứ không phải cơ chế thay thế rule engine.

## 8. Event thay món

Khi người dùng bấm đổi áo/quần/giày, `replaceRecommendationItem` tìm món thay thế bằng rule/scoring. Trước khi trả outfit mới, controller lưu feedback type `replace` cho item cũ ở vai trò bị thay.

Event này có trọng số âm nhẹ `-1.4`, thấp hơn dislike trực tiếp. Lý do là người dùng có thể đổi món để thử thêm lựa chọn chứ chưa chắc ghét hoàn toàn item đó. Thiết kế này tránh việc một lần đổi ngẫu nhiên khiến item bị phạt quá mạnh.

## 9. Luồng tuần tự

```plantuml
@startuml
actor User
participant "Recommendation.jsx" as FE
participant "recommendation.controller.js" as Controller
database "RecommendationFeedback" as Feedback
database "WearLog" as WearLog
database "WardrobeItem" as Items
database "StyleProfile" as Profile
participant "personalization.service.js" as Personalization

User -> FE: Bấm Hợp gu, Chưa hợp hoặc sao
FE -> Controller: POST /api/recommendation/feedback
Controller -> Items: Kiểm tra itemIds thuộc user hiện tại
Controller -> Feedback: Lưu phản hồi hợp lệ
Controller -> Personalization: getPersonalizationProfile(userId)
Personalization -> Feedback: Đọc phản hồi gần nhất
Personalization -> WearLog: Đọc lịch mặc có rating
Personalization -> Items: Đọc món yêu thích
Personalization -> Profile: Đọc style profile
Personalization --> Controller: Tóm tắt gu cá nhân
Controller --> FE: 201 + personalization
FE --> User: Hiển thị phản hồi đã ghi nhận

User -> FE: Tạo gợi ý mới
FE -> Controller: POST /api/recommendation/generate
Controller -> Personalization: Lấy profile
Controller -> Personalization: applyPersonalization(candidate scores)
Controller --> FE: Outfit + score + personalization
@enduml
```

## 10. Giao diện frontend

`Recommendation.jsx` lấy các item trong outfit hiện tại, bỏ giá trị rỗng và gửi id của phần trên/phần dưới/giày nếu có. Nếu outfit thiếu phần trên hoặc phần dưới, frontend không gửi phản hồi vì backend yêu cầu tối thiểu hai item.

Khi chọn **Chưa hợp**, giao diện mở nhóm chip lý do thay vì gửi dislike trống ngay. Khi bấm sao, state `selectedRating` được cập nhật để người dùng thấy rõ mức đánh giá vừa chọn. Sau response thành công, `setPersonalization` cập nhật profile không cần tải lại trang.

Khối UI hiển thị ba trạng thái dễ hiểu:

- Chưa đủ dữ liệu: giải thích hệ thống mới bắt đầu học phản hồi.
- Có dữ liệu nhưng chưa `active`: có tín hiệu nhưng chưa đủ mạnh.
- `active`: hiển thị các xu hướng style/màu và badge điều chỉnh điểm nếu outfit nhận cộng/trừ score.

## 11. Checklist kiểm thử thủ công

- Tạo outfit có áo và quần, bấm **Hợp gu**: thấy thông báo thành công và profile tăng `feedbackCount`.
- Chọn **Chưa hợp** rồi chọn “Không đúng phong cách”: request có `feedbackType = dislike`, `reason = not_my_style`.
- Bấm 1 sao và 5 sao trên các outfit khác nhau: backend chỉ nhận số nguyên 1–5.
- Dùng developer tools gửi rating 0, 6 hoặc 2.5: API trả `400`.
- Gửi item id của user khác: API trả `400`, không tạo record.
- Gửi một `itemId` duy nhất: API trả `400`.
- Tạo nhiều phản hồi rồi tạo outfit mới: UI hiển thị “Cá nhân hóa đang hoạt động” và candidate có thể có `personalizationAdjustment`.
- Thử dịp/thời tiết có rule cứng: phản hồi cá nhân không được làm hệ thống ưu tiên một outfit vi phạm điều kiện đó.

## 12. Hạn chế và hướng phát triển

Phiên bản hiện tại chưa có trang lịch sử phản hồi để người dùng xem/xóa/tự sửa tín hiệu cũ. Weight là các hằng số được thiết kế thủ công, chưa học từ đánh giá thống kê lớn. Hệ thống cũng chưa phân tách rõ dislike một item với dislike toàn bộ cách phối khi frontend gửi feedback cho các item trong outfit.

Có thể phát triển tiếp bằng cách thêm màn hình quản lý phản hồi, áp dụng giảm trọng số theo thời gian, cho người dùng đánh giá từng item riêng lẻ, so sánh A/B gợi ý và theo dõi mức cải thiện của các gợi ý theo dữ liệu thực tế. Những hướng này cần tiếp tục giữ nguyên nguyên tắc: dữ liệu thuộc user, giải thích được và không vượt qua các rule an toàn/ngữ cảnh.
