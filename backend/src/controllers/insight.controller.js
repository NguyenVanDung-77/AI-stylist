const WardrobeItem = require('../models/WardrobeItem');
const WearLog = require('../models/WearLog');
const WishlistItem = require('../models/WishlistItem');

const categoryLabels = {
    Tops: 'áo',
    Ao: 'áo',
    Bottoms: 'quần',
    Quan: 'quần',
    Outerwear: 'áo khoác',
    Khoac: 'áo khoác',
    Shoes: 'giày',
    Giay: 'giày',
    Dresses: 'váy',
    Vay: 'váy',
    Accessories: 'phụ kiện'
};

const valueLabels = {
    'Trung tinh': 'trung tính',
    'Sang mau': 'sáng màu',
    'Toi mau': 'tối màu',
    'Noi bat': 'nổi bật',
    Pastel: 'pastel',
    Minimalist: 'tối giản',
    Casual: 'thường ngày',
    Formal: 'trang trọng',
    Streetwear: 'đường phố',
    Sporty: 'thể thao',
    Vintage: 'cổ điển',
    Ha: 'hè',
    Thu: 'mưa/thu',
    Dong: 'lạnh',
    'Bon mua': 'bốn mùa'
};

function labelOf(value, fallback = 'chưa rõ') {
    return valueLabels[value] || categoryLabels[value] || value || fallback;
}

function countBy(items, field) {
    return items.reduce((acc, item) => {
        const key = item?.[field] || 'Chưa rõ';
        acc[key] = (acc[key] || 0) + 1;
        return acc;
    }, {});
}

function topEntry(counts) {
    return Object.entries(counts).sort((a, b) => b[1] - a[1])[0] || [null, 0];
}

function percent(part, total) {
    if (!total) return 0;
    return Math.round((part / total) * 100);
}

function hasCategory(items, categories) {
    return items.some(item => categories.includes(item.category));
}

function compactCounts(counts) {
    return Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([name, count]) => ({ name, label: labelOf(name), count }));
}

async function getPersonalInsights(req, res) {
    try {
        const userId = String(req.user._id);
        const [items, wearLogs, wishlist] = await Promise.all([
            WardrobeItem.find({ userId }).sort({ createdAt: -1 }),
            WearLog.find({ userId }).sort({ wornDate: -1 }).limit(180).populate('itemIds'),
            WishlistItem.find({ userId, status: 'open' }).sort({ priority: 1, createdAt: -1 }).limit(20)
        ]);

        const wornIds = new Set();
        const wornItems = [];
        wearLogs.forEach(log => {
            (log.itemIds || []).forEach(item => {
                const id = String(item?._id || item);
                wornIds.add(id);
                if (item?.category) wornItems.push(item);
            });
        });

        const sourceItems = wornItems.length ? wornItems : items;
        const totalItems = items.length;
        const unusedItems = items.filter(item => !item.last_worn_date && !wornIds.has(String(item._id)));
        const [topColor, topColorCount] = topEntry(countBy(sourceItems, 'color_family'));
        const [topStyle, topStyleCount] = topEntry(countBy(sourceItems, 'style'));
        const [topSeason, topSeasonCount] = topEntry(countBy(items, 'season'));
        const missingShoes = !hasCategory(items, ['Shoes', 'Giay']);
        const neutralRatio = percent(items.filter(item => item.color_family === 'Trung tinh').length, totalItems);
        const unusedRatio = percent(unusedItems.length, totalItems);

        const insights = [];
        if (topColor) {
            insights.push({
                type: 'color',
                title: `Bạn dùng màu ${labelOf(topColor)} nhiều nhất`,
                detail: wornItems.length
                    ? `${topColorCount} lượt mặc gần đây nghiêng về nhóm màu ${labelOf(topColor)}.`
                    : `${topColorCount} món trong tủ thuộc nhóm màu ${labelOf(topColor)}.`,
                tone: 'pink'
            });
        }

        if (topStyle) {
            insights.push({
                type: 'style',
                title: `Phong cách nổi bật là ${labelOf(topStyle)}`,
                detail: `Hệ thống sẽ ưu tiên outfit hợp gu này, nhưng vẫn nên thử vài combo khác để tủ đồ bớt một màu.`,
                tone: 'indigo'
            });
        }

        if (missingShoes) {
            insights.push({
                type: 'gap',
                title: 'Bạn đang thiếu giày trong tủ đồ',
                detail: 'Thêm một đôi sneaker trắng, đen hoặc xám sẽ làm outfit và packing list hoàn chỉnh hơn.',
                tone: 'amber'
            });
        }

        insights.push({
            type: 'unused',
            title: `${unusedRatio}% tủ đồ chưa từng được đánh dấu đã mặc`,
            detail: unusedItems.length
                ? `Có ${unusedItems.length} món nên thử lại, đưa vào lookbook hoặc cân nhắc dọn tủ.`
                : 'Tủ đồ đang được sử dụng khá đều, dữ liệu mặc đồ tốt cho gợi ý sau này.',
            tone: unusedRatio >= 30 ? 'red' : 'emerald'
        });

        if (topSeason) {
            insights.push({
                type: 'season',
                title: `Tủ đồ nghiêng về mùa ${labelOf(topSeason)}`,
                detail: `${topSeasonCount} món thuộc nhóm này. Gợi ý outfit và hành lý sẽ ưu tiên mùa/thời tiết tương ứng.`,
                tone: 'cyan'
            });
        }

        const weeklySuggestions = [];
        if (neutralRatio >= 45) weeklySuggestions.push('Tuần này nên thử một outfit sáng màu hơn để tạo điểm nhấn.');
        if (missingShoes) weeklySuggestions.push('Ưu tiên thêm giày trung tính vào danh sách cần mua.');
        if (unusedRatio >= 30) weeklySuggestions.push('Chọn 1-2 món lâu chưa mặc để phối lại trước khi mua thêm.');
        if (!weeklySuggestions.length) weeklySuggestions.push('Tủ đồ đang khá cân bằng, hãy lưu thêm outfit đẹp vào Lookbook.');

        res.json({
            summary: {
                totalItems,
                wearLogs: wearLogs.length,
                unusedItems: unusedItems.length,
                unusedRatio,
                openWishlist: wishlist.length,
                missingShoes,
                topColor: topColor ? { code: topColor, label: labelOf(topColor), count: topColorCount } : null,
                topStyle: topStyle ? { code: topStyle, label: labelOf(topStyle), count: topStyleCount } : null
            },
            insights,
            weeklySuggestions,
            charts: {
                colors: compactCounts(countBy(items, 'color_family')),
                styles: compactCounts(countBy(items, 'style')),
                seasons: compactCounts(countBy(items, 'season')),
                categories: compactCounts(countBy(items, 'category'))
            },
            wishlist: wishlist.map(item => ({
                _id: item._id,
                title: item.title,
                priority: item.priority,
                reason: item.reason
            }))
        });
    } catch (error) {
        console.error('Insight error:', error);
        res.status(500).json({ error: 'Lỗi server khi tạo báo cáo insight cá nhân' });
    }
}

module.exports = { getPersonalInsights };
