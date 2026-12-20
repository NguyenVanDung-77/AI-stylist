const path = require('path');
const fs = require('fs');
const WardrobeItem = require('../models/WardrobeItem');
const StyleProfile = require('../models/StyleProfile');

const editableFields = [
    'category',
    'pattern',
    'season',
    'occasion',
    'material',
    'style',
    'fit',
    'length',
    'warmth_level',
    'color_family'
];

function buildStats(items) {
    const stats = {
        total: items.length,
        favorites: items.filter(item => item.isFavorite).length,
        categories: {},
        styles: {},
        occasions: {},
        colors: {},
        seasons: {}
    };

    items.forEach(item => {
        const category = item.category || 'Uncategorized';
        const style = item.style || 'Unknown';
        const occasion = item.occasion || 'Unknown';
        const color = item.color_family || 'Unknown';
        const season = item.season || 'Unknown';

        stats.categories[category] = (stats.categories[category] || 0) + 1;
        stats.styles[style] = (stats.styles[style] || 0) + 1;
        stats.occasions[occasion] = (stats.occasions[occasion] || 0) + 1;
        stats.colors[color] = (stats.colors[color] || 0) + 1;
        stats.seasons[season] = (stats.seasons[season] || 0) + 1;
    });

    return stats;
}

function countBy(items, field) {
    return items.reduce((acc, item) => {
        const key = item[field] || 'Unknown';
        acc[key] = (acc[key] || 0) + 1;
        return acc;
    }, {});
}

function topEntries(map, limit = 5) {
    return Object.entries(map)
        .sort((a, b) => b[1] - a[1])
        .slice(0, limit)
        .map(([name, count]) => ({ name, count }));
}

function clampScore(value) {
    return Math.max(0, Math.min(100, Math.round(value)));
}

function normalizeText(value) {
    return String(value || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
}

const reportLabelMap = {
    Tops: 'Áo',
    Ao: 'Áo',
    Bottoms: 'Quần',
    Quan: 'Quần',
    Outerwear: 'Áo khoác',
    Khoac: 'Áo khoác',
    Dresses: 'Váy',
    Vay: 'Váy',
    Shoes: 'Giày',
    Giay: 'Giày',
    Accessories: 'Phụ kiện',
    'Trung tinh': 'Trung tính',
    'Sang mau': 'Sáng màu',
    'Toi mau': 'Tối màu',
    'Noi bat': 'Nổi bật',
    'Tuoi sang': 'Tươi sáng',
    Casual: 'Thường ngày',
    Minimalist: 'Tối giản',
    Formal: 'Trang trọng',
    Streetwear: 'Đường phố',
    Sporty: 'Thể thao',
    Classic: 'Cổ điển'
};

function displayLabel(value, fallback = 'Món đồ') {
    if (!value) return fallback;
    return reportLabelMap[value] || value;
}

function categoryGroup(category) {
    const value = normalizeText(category);
    if (['tops', 'ao', 'shirt', 'tshirt', 'outerwear', 'khoac', 'ao khoac'].includes(value)) return 'top';
    if (['bottoms', 'quan', 'pants', 'shorts', 'jeans'].includes(value)) return 'bottom';
    if (['shoes', 'giay'].includes(value)) return 'shoes';
    if (['dresses', 'vay', 'dam'].includes(value)) return 'dress';
    if (['accessories', 'phu kien'].includes(value)) return 'accessory';
    return 'other';
}

function findDuplicateGroups(items) {
    const groups = items.reduce((acc, item) => {
        const key = [
            categoryGroup(item.category),
            normalizeText(item.style),
            normalizeText(item.color_family),
            normalizeText(item.season)
        ].join('|');
        if (!acc[key]) acc[key] = [];
        acc[key].push(item);
        return acc;
    }, {});

    return Object.values(groups)
        .filter(group => group.length >= 2)
        .sort((a, b) => b.length - a.length)
        .slice(0, 6)
        .map(group => ({
            title: `${displayLabel(group[0].category)} ${displayLabel(group[0].color_family, '')}`.trim(),
            count: group.length,
            items: group.map(item => ({
                _id: item._id,
                image_url: item.image_url,
                category: item.category,
                style: item.style,
                color_family: item.color_family,
                season: item.season
            }))
        }));
}

function buildReportSuggestions(scores, duplicateGroups, items) {
    const suggestions = [];

    if (scores.categoryBalance < 70) {
        suggestions.push('Tủ đồ đang lệch nhóm món. Nên bổ sung món còn thiếu như giày, quần basic hoặc áo dễ phối để outfit hoàn chỉnh hơn.');
    }
    if (scores.colorDiversity < 70) {
        suggestions.push('Màu sắc còn chưa đa dạng hoặc bị lệch một nhóm màu. Hãy thêm một vài màu trung tính và một màu nhấn dễ phối.');
    }
    if (scores.weatherReadiness < 70) {
        suggestions.push('Độ sẵn sàng theo thời tiết chưa cao. Nên có thêm đồ mùa hè, đồ đi mưa hoặc áo khoác mỏng tùy thói quen di chuyển.');
    }
    if (scores.duplication < 75 && duplicateGroups.length > 0) {
        suggestions.push('Có vài nhóm đồ khá giống nhau. Khi dọn tủ, hãy giữ món mặc đẹp nhất hoặc dễ phối nhất trong từng nhóm.');
    }
    if (scores.styleFit < 70) {
        suggestions.push('Phong cách trong tủ chưa bám sát hồ sơ cá nhân. Hãy cập nhật profile hoặc ưu tiên mua món đúng style bạn thích.');
    }
    if (items.length < 8) {
        suggestions.push('Số món còn ít, báo cáo sẽ chính xác hơn khi bạn thêm thêm áo, quần, giày và áo khoác cơ bản.');
    }
    if (suggestions.length === 0) {
        suggestions.push('Tủ đồ đang khá cân bằng. Giai đoạn tiếp theo nên tập trung lưu outfit đẹp vào Lookbook và theo dõi lịch mặc.');
    }

    return suggestions;
}

async function buildWardrobeReport(userId) {
    const [items, profile] = await Promise.all([
        WardrobeItem.find({ userId }).sort({ createdAt: -1 }),
        StyleProfile.findOne({ userId })
    ]);

    const total = items.length;
    const colors = countBy(items, 'color_family');
    const styles = countBy(items, 'style');
    const categories = countBy(items, 'category');
    const seasons = countBy(items, 'season');
    const duplicateGroups = findDuplicateGroups(items);

    const colorCount = Object.keys(colors).filter(key => key !== 'Unknown').length;
    const dominantColor = Math.max(0, ...Object.values(colors));
    const neutralCount = items.filter(item => normalizeText(item.color_family).includes('trung tinh')).length;
    const neutralRatio = total ? neutralCount / total : 0;
    const colorDiversity = total
        ? clampScore((colorCount * 18) + (neutralRatio >= 0.2 && neutralRatio <= 0.6 ? 24 : 10) - (dominantColor / total > 0.55 ? 18 : 0))
        : 0;

    const topCount = items.filter(item => categoryGroup(item.category) === 'top').length;
    const bottomCount = items.filter(item => categoryGroup(item.category) === 'bottom').length;
    const shoesCount = items.filter(item => categoryGroup(item.category) === 'shoes').length;
    const outerwearCount = items.filter(item => normalizeText(item.category).includes('khoac') || normalizeText(item.category).includes('outerwear')).length;
    const categoryBalance = total
        ? clampScore(
            (topCount > 0 ? 25 : 0) +
            (bottomCount > 0 ? 25 : 0) +
            (shoesCount > 0 ? 18 : 0) +
            (outerwearCount > 0 ? 12 : 0) +
            Math.max(0, 20 - Math.abs(topCount - bottomCount) * 5)
        )
        : 0;

    const preferredStyles = (profile?.preferredStyles || []).map(normalizeText).filter(Boolean);
    const preferredColors = (profile?.preferredColors || []).map(normalizeText).filter(Boolean);
    const styleMatches = preferredStyles.length
        ? items.filter(item => preferredStyles.includes(normalizeText(item.style))).length
        : Math.min(total, Object.keys(styles).length * 2);
    const colorMatches = preferredColors.length
        ? items.filter(item => preferredColors.includes(normalizeText(item.color_family))).length
        : Math.min(total, neutralCount + colorCount);
    const styleFit = total
        ? clampScore((styleMatches / total) * 70 + (colorMatches / total) * 30)
        : 0;

    const hotReady = items.filter(item => ['ha', 'bon mua'].includes(normalizeText(item.season)) && Number(item.warmth_level || 2) <= 2).length;
    const rainReady = items.filter(item => ['thu', 'bon mua'].includes(normalizeText(item.season)) || categoryGroup(item.category) === 'top' && Number(item.warmth_level || 2) >= 2).length;
    const coldReady = items.filter(item => ['dong', 'thu', 'bon mua'].includes(normalizeText(item.season)) && Number(item.warmth_level || 2) >= 2).length;
    const weatherReadiness = total
        ? clampScore((hotReady > 0 ? 28 : 0) + (rainReady > 1 ? 24 : 8) + (coldReady > 0 ? 18 : 0) + Math.min(Object.keys(seasons).length * 10, 30))
        : 0;

    const duplicatedItemCount = duplicateGroups.reduce((sum, group) => sum + group.count, 0);
    const duplication = total
        ? clampScore(100 - Math.max(0, duplicatedItemCount - duplicateGroups.length) * 10)
        : 100;

    const scores = {
        colorDiversity,
        categoryBalance,
        styleFit,
        weatherReadiness,
        duplication
    };
    const totalScore = clampScore(Object.values(scores).reduce((sum, score) => sum + score, 0) / 5);

    return {
        totalScore,
        scores,
        counts: {
            total,
            favorites: items.filter(item => item.isFavorite).length,
            tops: topCount,
            bottoms: bottomCount,
            shoes: shoesCount,
            outerwear: outerwearCount
        },
        topColors: topEntries(colors),
        topStyles: topEntries(styles),
        topCategories: topEntries(categories),
        topSeasons: topEntries(seasons),
        duplicateGroups,
        suggestions: buildReportSuggestions(scores, duplicateGroups, items)
    };
}

function hasAny(items, categories) {
    return items.some(item => categories.includes(item.category));
}

function buildBasicSuggestions(items) {
    const suggestions = [];

    if (!hasAny(items, ['Tops', 'Ao'])) {
        suggestions.push({
            title: 'Thêm áo basic',
            reason: 'Tủ đồ cần ít nhất một món phần trên để tạo outfit ổn định.',
            priority: 'high'
        });
    }

    if (!hasAny(items, ['Bottoms', 'Quan', 'Dresses', 'Vay'])) {
        suggestions.push({
            title: 'Thêm quần hoặc váy',
            reason: 'Cần có phần dưới để scoring outfit hoạt động tốt.',
            priority: 'high'
        });
    }

    if (!hasAny(items, ['Shoes', 'Giay'])) {
        suggestions.push({
            title: 'Thêm một đôi giày trung tính',
            reason: 'Giày giúp outfit hoàn chỉnh hơn và dễ gợi ý cho nhiều dịp.',
            priority: 'medium'
        });
    }

    if (!hasAny(items, ['Outerwear', 'Khoac'])) {
        suggestions.push({
            title: 'Thêm áo khoác mỏng',
            reason: 'Một áo khoác nhẹ giúp tủ đồ linh hoạt hơn khi trời mưa, đi tối hoặc ngồi phòng lạnh.',
            priority: 'medium'
        });
    }

    const neutralCount = items.filter(item => item.color_family === 'Trung tinh').length;
    if (items.length >= 4 && neutralCount / items.length < 0.25) {
        suggestions.push({
            title: 'Bổ sung màu trung tính',
            reason: 'Màu trung tính như đen, trắng, xám, be giúp phối đồ dễ hơn.',
            priority: 'medium'
        });
    }

    const summerReady = items.filter(item => ['Ha', 'Bon mua'].includes(item.season)).length;
    if (items.length >= 5 && summerReady / items.length < 0.35) {
        suggestions.push({
            title: 'Thêm đồ hợp ngày nóng',
            reason: 'Tủ đồ nên có thêm món mùa hè hoặc bốn mùa để gợi ý tốt hơn khi thời tiết nóng.',
            priority: 'medium'
        });
    }

    const dailyCount = items.filter(item => item.occasion === 'Hang ngay').length;
    if (items.length >= 4 && dailyCount / items.length < 0.3) {
        suggestions.push({
            title: 'Thêm đồ hằng ngày',
            reason: 'Đồ hằng ngày làm tăng tính linh hoạt của tủ đồ.',
            priority: 'low'
        });
    }

    if (suggestions.length === 0) {
        suggestions.push({
            title: 'Tủ đồ đang cân bằng',
            reason: 'Bạn đã có đủ các nhóm cơ bản để tạo gợi ý outfit.',
            priority: 'good'
        });
    }

    return suggestions;
}

function buildAnalytics(items) {
    const categories = countBy(items, 'category');
    const styles = countBy(items, 'style');
    const colors = countBy(items, 'color_family');
    const occasions = countBy(items, 'occasion');
    const seasons = countBy(items, 'season');
    const suggestions = buildBasicSuggestions(items);

    const hasTop = hasAny(items, ['Tops', 'Ao', 'Outerwear', 'Khoac']);
    const hasBottom = hasAny(items, ['Bottoms', 'Quan', 'Dresses', 'Vay']);
    const hasShoes = hasAny(items, ['Shoes', 'Giay']);
    const hasNeutral = items.some(item => item.color_family === 'Trung tinh');
    const hasSummerReady = items.some(item => ['Ha', 'Bon mua'].includes(item.season));
    const hasRainOrColdReady = items.some(item => ['Thu', 'Dong', 'Bon mua'].includes(item.season));
    const varietyScore = Math.min(Object.keys(categories).length * 15, 45);
    const seasonalScore = Math.min(
        (hasSummerReady ? 25 : 0) +
        (hasRainOrColdReady ? 20 : 0) +
        Object.keys(seasons).length * 12,
        100
    );
    const readinessScore = Math.min(
        (hasTop ? 20 : 0) +
        (hasBottom ? 20 : 0) +
        (hasShoes ? 10 : 0) +
        (hasNeutral ? 15 : 0) +
        varietyScore,
        100
    );

    return {
        total: items.length,
        readinessScore,
        seasonalScore,
        topCategories: topEntries(categories),
        topStyles: topEntries(styles),
        topColors: topEntries(colors),
        topOccasions: topEntries(occasions),
        topSeasons: topEntries(seasons),
        suggestions
    };
}

function buildQuery(req) {
    const query = { userId: req.user._id };
    const { category, style, occasion, color_family, season, search, favorite } = req.query;

    if (category) query.category = category;
    if (style) query.style = style;
    if (occasion) query.occasion = occasion;
    if (color_family) query.color_family = color_family;
    if (season) query.season = season;
    if (favorite === 'true') query.isFavorite = true;
    if (search) {
        query.$or = [
            { originalName: { $regex: search, $options: 'i' } },
            { category: { $regex: search, $options: 'i' } },
            { style: { $regex: search, $options: 'i' } },
            { occasion: { $regex: search, $options: 'i' } },
            { color_family: { $regex: search, $options: 'i' } },
            { season: { $regex: search, $options: 'i' } }
        ];
    }

    return query;
}

function getLocalUploadPath(imageUrl) {
    if (!imageUrl) return null;
    const filename = path.basename(imageUrl);
    const uploadPath = path.resolve(__dirname, '../../uploads', filename);
    const uploadRoot = path.resolve(__dirname, '../../uploads');

    if (!uploadPath.startsWith(uploadRoot)) return null;
    return uploadPath;
}

const listWardrobe = async (req, res) => {
    try {
        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.min(48, Math.max(4, Number(req.query.limit) || 12));
        const skip = (page - 1) * limit;
        const query = buildQuery(req);
        const allItems = await WardrobeItem.find({ userId: req.user._id }).sort({ createdAt: -1 });
        const [items, filteredTotal] = await Promise.all([
            WardrobeItem.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
            WardrobeItem.countDocuments(query)
        ]);
        const totalPages = Math.max(1, Math.ceil(filteredTotal / limit));

        res.json({
            items,
            stats: buildStats(allItems),
            filteredTotal,
            pagination: {
                page,
                limit,
                totalPages,
                hasPrev: page > 1,
                hasNext: page < totalPages
            }
        });
    } catch (error) {
        console.error('Wardrobe list error:', error);
        res.status(500).json({ error: 'Lỗi server khi tải tủ đồ' });
    }
};

const getWardrobeAnalytics = async (req, res) => {
    try {
        const items = await WardrobeItem.find({ userId: req.user._id }).sort({ createdAt: -1 });
        res.json({ analytics: buildAnalytics(items) });
    } catch (error) {
        console.error('Wardrobe analytics error:', error);
        res.status(500).json({ error: 'Lỗi server khi tải thống kê tủ đồ' });
    }
};

const getWardrobeReport = async (req, res) => {
    try {
        const report = await buildWardrobeReport(req.user._id);
        res.json({ report });
    } catch (error) {
        console.error('Wardrobe report error:', error);
        res.status(500).json({ error: 'Lỗi server khi tạo báo cáo tủ đồ' });
    }
};

const toggleFavorite = async (req, res) => {
    try {
        const item = await WardrobeItem.findOne({ _id: req.params.id, userId: req.user._id });
        if (!item) {
            return res.status(404).json({ error: 'Không tìm thấy món đồ' });
        }

        item.isFavorite = req.body.isFavorite === undefined ? !item.isFavorite : Boolean(req.body.isFavorite);
        await item.save();

        res.json({ message: item.isFavorite ? 'Đã thêm vào yêu thích' : 'Đã bỏ yêu thích', item });
    } catch (error) {
        console.error('Wardrobe favorite error:', error);
        res.status(500).json({ error: 'Lỗi server khi cập nhật yêu thích' });
    }
};

const updateWardrobeItem = async (req, res) => {
    try {
        const item = await WardrobeItem.findOne({ _id: req.params.id, userId: req.user._id });
        if (!item) {
            return res.status(404).json({ error: 'Không tìm thấy món đồ' });
        }

        editableFields.forEach(field => {
            if (req.body[field] !== undefined) {
                item[field] = field === 'warmth_level' ? Number(req.body[field]) || 2 : req.body[field];
            }
        });

        if (req.body.hex_color !== undefined) {
            item.hex_colors = req.body.hex_color ? [req.body.hex_color] : [];
        }

        await item.save();
        res.json({ message: 'Cập nhật món đồ thành công', item });
    } catch (error) {
        console.error('Wardrobe update error:', error);
        res.status(500).json({ error: 'Lỗi server khi cập nhật món đồ' });
    }
};

const deleteWardrobeItem = async (req, res) => {
    try {
        const item = await WardrobeItem.findOne({ _id: req.params.id, userId: req.user._id });
        if (!item) {
            return res.status(404).json({ error: 'Không tìm thấy món đồ' });
        }

        const uploadPath = getLocalUploadPath(item.image_url);
        await WardrobeItem.deleteOne({ _id: req.params.id, userId: req.user._id });

        if (uploadPath && fs.existsSync(uploadPath)) {
            fs.unlinkSync(uploadPath);
        }

        res.json({ message: 'Xoá thành công' });
    } catch (error) {
        console.error('Wardrobe delete error:', error);
        res.status(500).json({ error: 'Lỗi server khi xoá món đồ' });
    }
};

module.exports = {
    listWardrobe,
    getWardrobeAnalytics,
    getWardrobeReport,
    toggleFavorite,
    updateWardrobeItem,
    deleteWardrobeItem
};
