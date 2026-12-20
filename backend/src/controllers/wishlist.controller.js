const WishlistItem = require('../models/WishlistItem');
const WardrobeItem = require('../models/WardrobeItem');
const User = require('../models/User');
const StyleProfile = require('../models/StyleProfile');
const BodyProfile = require('../models/BodyProfile');
const { withGroqRotation } = require('../services/groqClient');

function userIdOf(req) {
    return String(req.user._id);
}

function hasAny(items, categories) {
    return items.some(item => categories.includes(item.category));
}

function countBy(items, field) {
    return items.reduce((acc, item) => {
        const key = item[field] || 'Unknown';
        acc[key] = (acc[key] || 0) + 1;
        return acc;
    }, {});
}

function priorityWeight(priority) {
    return { high: 3, medium: 2, low: 1 }[priority] || 0;
}

function normalizeText(value = '') {
    return String(value).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function itemText(item) {
    return [
        item.category,
        item.style,
        item.occasion,
        item.color_family,
        item.pattern,
        item.season,
        item.fit,
        item.length,
        item.material,
        item.description,
        item.ai_description,
        item.originalName,
        ...(Array.isArray(item.detected_tags) ? item.detected_tags : [])
    ].filter(Boolean).join(' ');
}

function itemHasAny(item, keywords = []) {
    const text = normalizeText(itemText(item));
    return keywords.some(keyword => text.includes(normalizeText(keyword)));
}

function countMatching(items, predicate) {
    return items.filter(predicate).length;
}

function topCount(items) {
    return countMatching(items, item => ['Tops', 'Ao'].includes(item.category));
}

function bottomCount(items) {
    return countMatching(items, item => ['Bottoms', 'Quan', 'Dresses', 'Vay'].includes(item.category));
}

function shoeCount(items) {
    return countMatching(items, item => ['Shoes', 'Giay'].includes(item.category));
}

function hasNeutralTop(items) {
    return items.some(item => ['Tops', 'Ao'].includes(item.category) && ['Trung tinh', 'Sang mau'].includes(item.color_family));
}

function hasDarkBottom(items) {
    return items.some(item => ['Bottoms', 'Quan'].includes(item.category) && ['Trung tinh', 'Toi mau'].includes(item.color_family));
}

function hasBreathableTop(items) {
    return items.some(item => ['Tops', 'Ao'].includes(item.category) && (
        item.season === 'Ha' ||
        item.warmth_level <= 2 ||
        itemHasAny(item, ['cotton', 'linen', 'lanh', 'thun', 'thoang', 'mesh'])
    ));
}

function hasShortBottom(items) {
    return items.some(item => ['Bottoms', 'Quan'].includes(item.category) && (
        item.length === 'Ngan' ||
        itemHasAny(item, ['short', 'quan dui', 'ngan'])
    ));
}

function hasSportBottom(items) {
    return items.some(item => ['Bottoms', 'Quan'].includes(item.category) && itemHasAny(item, ['sport', 'the thao', 'jogger', 'track', 'short', 'running']));
}

function normalizeGoalDetail(value = '') {
    const text = normalizeText(value);
    if (['football', 'soccer', 'futsal', 'da bong', 'bong da'].some(keyword => text.includes(keyword))) return 'football';
    if (['running', 'chay bo', 'marathon'].some(keyword => text.includes(keyword))) return 'running';
    if (['gym', 'fitness', 'tap gym'].some(keyword => text.includes(keyword))) return 'gym';
    return '';
}

function hasFootballTop(items) {
    return items.some(item => ['Tops', 'Ao'].includes(item.category) && itemHasAny(item, [
        'da bong', 'bong da', 'football', 'soccer', 'futsal', 'jersey', 'ao da banh', 'ao bong da',
        'sport', 'the thao', 'training', 'polyester', 'dri-fit', 'dry fit', 'mesh'
    ]));
}

function hasFootballBottom(items) {
    return items.some(item => ['Bottoms', 'Quan'].includes(item.category) && itemHasAny(item, [
        'da bong', 'bong da', 'football', 'soccer', 'futsal', 'sport', 'the thao',
        'training', 'polyester'
    ]));
}

function hasFootballShoes(items) {
    return items.some(item => ['Shoes', 'Giay'].includes(item.category) && itemHasAny(item, [
        'da bong', 'bong da', 'football', 'soccer', 'futsal', 'san co', 'san nhan tao',
        'giay dinh', 'cleat', 'stud', 'tf', 'ic'
    ]));
}

function hasOuterwear(items) {
    return hasAny(items, ['Outerwear', 'Khoac']);
}

function hasFormalTop(items) {
    return items.some(item => ['Tops', 'Ao', 'Outerwear', 'Khoac'].includes(item.category) && (
        item.style === 'Formal' ||
        item.occasion === 'Cong so' ||
        itemHasAny(item, ['so mi', 'polo', 'blazer', 'vest', 'cong so', 'formal'])
    ));
}

function makeSuggestion(title, category, colorFamily, season, priority, reason, match, missingSignal) {
    return {
        title,
        category,
        color_family: colorFamily,
        season,
        priority,
        reason,
        match,
        missingSignal
    };
}

const allowedCategories = ['Tops', 'Bottoms', 'Outerwear', 'Dresses', 'Shoes', 'Accessories'];
const allowedColors = ['Trung tinh', 'Sang mau', 'Toi mau', 'Pastel', 'Noi bat'];
const allowedSeasons = ['Bon mua', 'Ha', 'Thu', 'Dong'];
const allowedPriorities = ['high', 'medium', 'low'];

const categoryAliases = {
    tops: 'Tops',
    top: 'Tops',
    ao: 'Tops',
    shirt: 'Tops',
    tshirt: 'Tops',
    't shirt': 'Tops',
    polo: 'Tops',
    bottoms: 'Bottoms',
    bottom: 'Bottoms',
    quan: 'Bottoms',
    pants: 'Bottoms',
    trousers: 'Bottoms',
    jeans: 'Bottoms',
    dresses: 'Dresses',
    dress: 'Dresses',
    vay: 'Dresses',
    outerwear: 'Outerwear',
    jacket: 'Outerwear',
    coat: 'Outerwear',
    khoac: 'Outerwear',
    shoes: 'Shoes',
    shoe: 'Shoes',
    giay: 'Shoes',
    sneaker: 'Shoes',
    sandals: 'Shoes',
    accessories: 'Accessories',
    accessory: 'Accessories',
    'phu kien': 'Accessories'
};

const colorAliases = {
    'trung tinh': 'Trung tinh',
    neutral: 'Trung tinh',
    'sang mau': 'Sang mau',
    light: 'Sang mau',
    bright: 'Sang mau',
    'toi mau': 'Toi mau',
    dark: 'Toi mau',
    pastel: 'Pastel',
    'noi bat': 'Noi bat',
    bold: 'Noi bat',
    accent: 'Noi bat'
};

const seasonAliases = {
    'bon mua': 'Bon mua',
    'quanh nam': 'Bon mua',
    all: 'Bon mua',
    summer: 'Ha',
    ha: 'Ha',
    hot: 'Ha',
    rain: 'Thu',
    rainy: 'Thu',
    thu: 'Thu',
    mua: 'Thu',
    cold: 'Dong',
    winter: 'Dong',
    dong: 'Dong',
    lanh: 'Dong'
};

function normalizeEnum(value, allowed, aliases, fallback) {
    const raw = String(value || '').trim();
    if (allowed.includes(raw)) return raw;
    return aliases[normalizeText(raw)] || fallback;
}

function normalizePriority(value) {
    const raw = normalizeText(value);
    if (allowedPriorities.includes(raw)) return raw;
    if (['cao', 'urgent', 'must buy', 'nen mua truoc'].includes(raw)) return 'high';
    if (['thap', 'de sau'].includes(raw)) return 'low';
    return 'medium';
}

function limitText(value, maxLength, fallback = '') {
    const text = String(value || '').replace(/\s+/g, ' ').trim();
    if (!text) return fallback;
    return text.slice(0, maxLength);
}

function sanitizeSuggestion(raw) {
    const title = limitText(raw?.title || raw?.name || raw?.item, 120);
    if (!title) return null;

    const reason = limitText(
        raw?.reason,
        1000,
        'Món này giúp lấp khoảng trống trong tủ đồ và hỗ trợ phối outfit đúng mục tiêu hơn.'
    );

    return {
        title,
        category: normalizeEnum(raw?.category, allowedCategories, categoryAliases, 'Tops'),
        color_family: normalizeEnum(raw?.color_family || raw?.colorFamily || raw?.color, allowedColors, colorAliases, 'Trung tinh'),
        season: normalizeEnum(raw?.season, allowedSeasons, seasonAliases, 'Bon mua'),
        priority: normalizePriority(raw?.priority),
        reason,
        match: limitText(raw?.match || raw?.occasionMatch, 80),
        missingSignal: limitText(raw?.missingSignal || raw?.missing_signal || raw?.gap, 180)
    };
}

function dedupeSuggestions(suggestions) {
    const unique = [];
    const seen = new Set();

    for (const suggestion of suggestions) {
        const key = `${normalizeText(suggestion.title)}|${suggestion.category}`;
        if (seen.has(key)) continue;
        seen.add(key);
        unique.push(suggestion);
    }

    return unique;
}

function parseJsonObject(text) {
    const raw = String(text || '').trim();
    if (!raw) throw new Error('AI wishlist response is empty');

    try {
        return JSON.parse(raw);
    } catch (error) {
        const match = raw.match(/\{[\s\S]*\}/);
        if (!match) throw error;
        return JSON.parse(match[0]);
    }
}

function publicAiError(error) {
    if (error?.code === 'NO_GROQ_KEYS') {
        return 'Chưa cấu hình khóa Groq, hệ thống đang dùng rule fallback.';
    }
    return 'AI chưa khả dụng hoặc phản hồi chưa đúng định dạng, hệ thống đang dùng rule fallback.';
}

function summarizeWardrobeItem(item) {
    return {
        category: item.category,
        style: item.style,
        occasion: item.occasion,
        color_family: item.color_family,
        season: item.season,
        fit: item.fit,
        material: item.material,
        warmth_level: item.warmth_level,
        description: item.description || item.ai_description || item.originalName || ''
    };
}

function summarizeProfile(user, styleProfile, bodyProfile) {
    return {
        gender: user?.gender || '',
        birthYear: user?.birthYear || '',
        preferredStyles: styleProfile?.preferredStyles || [],
        avoidStyles: styleProfile?.avoidStyles || [],
        preferredColors: styleProfile?.preferredColors || [],
        avoidColors: styleProfile?.avoidColors || [],
        preferredFits: styleProfile?.preferredFits || [],
        boldnessLevel: styleProfile?.boldnessLevel || 'medium',
        commonOccasions: styleProfile?.commonOccasions || [],
        styleNotes: styleProfile?.notes || '',
        heightCm: bodyProfile?.heightCm || '',
        bodyShape: bodyProfile?.bodyShape || '',
        fitPreference: bodyProfile?.fitPreference || '',
        comfortNotes: bodyProfile?.comfortNotes || ''
    };
}

const goalConfigs = {
    balanced: {
        label: 'Tủ đồ cân bằng',
        description: 'Bổ sung các món nền tảng để hệ thống phối được nhiều outfit hơn.',
        focus: ['áo', 'quần/váy', 'giày', 'áo khoác mỏng']
    },
    work_more: {
        label: 'Đi làm/công sở nhiều hơn',
        description: 'Ưu tiên món lịch sự, màu trung tính, dễ dùng khi họp, gặp khách hoặc thuyết trình.',
        focus: ['áo sơ mi/polo', 'quần dài trung tính', 'giày lịch sự', 'áo khoác mỏng']
    },
    weekend: {
        label: 'Đi chơi cuối tuần',
        description: 'Ưu tiên món thoải mái, có điểm nhấn vừa đủ và phối được nhiều ảnh đi chơi.',
        focus: ['áo basic đẹp', 'quần linh hoạt', 'sneaker', 'màu sáng/pastel']
    },
    beach_trip: {
        label: 'Du lịch biển',
        description: 'Ưu tiên đồ thoáng mát, quần short, màu sáng và món dễ xếp vali.',
        focus: ['áo linen/thun thoáng', 'quần short', 'dép/sandal', 'áo khoác chống nắng mỏng']
    },
    sport: {
        label: 'Tập luyện/thể thao',
        description: 'Ưu tiên món co giãn, nhẹ, thoáng và đúng hoạt động như chạy bộ, gym hoặc đá bóng.',
        focus: ['áo thể thao', 'quần short/jogger', 'giày vận động']
    },
    party: {
        label: 'Tiệc tùng/sự kiện',
        description: 'Ưu tiên món gọn gàng, có điểm nhấn nhưng không quá xuề xòa.',
        focus: ['áo lịch sự', 'quần tối màu', 'giày sạch', 'phụ kiện tinh tế']
    },
    travel_light: {
        label: 'Đi du lịch gọn vali',
        description: 'Ưu tiên món đa dụng, ít nhăn, phối lặp được nhiều ngày.',
        focus: ['áo trung tính', 'quần đa dụng', 'áo khoác mỏng', 'giày dễ đi']
    }
};

function buildGenericSuggestions(items) {
    const suggestions = [];
    const total = items.length || 1;
    const colors = countBy(items, 'color_family');
    const seasons = countBy(items, 'season');
    const neutralRatio = (colors['Trung tinh'] || 0) / total;
    const summerCount = (seasons.Ha || 0) + (seasons['Bon mua'] || 0);
    const coldCount = (seasons.Dong || 0) + (seasons.Thu || 0);

    if (!hasAny(items, ['Shoes', 'Giay'])) {
        suggestions.push({
            title: 'Giày sneaker trắng',
            category: 'Shoes',
            color_family: 'Trung tinh',
            season: 'Bon mua',
            priority: 'high',
            reason: 'Tủ đồ chưa có giày nên outfit dễ thiếu phần hoàn thiện. Sneaker trắng phối được với jean, quần short, áo basic và đa số dịp hằng ngày.'
        });
    }

    if (!hasAny(items, ['Tops', 'Ao'])) {
        suggestions.push({
            title: 'Áo thun basic trắng',
            category: 'Tops',
            color_family: 'Trung tinh',
            season: 'Bon mua',
            priority: 'high',
            reason: 'Bạn cần ít nhất một món phần trên thật cơ bản để hệ thống tạo outfit ổn định hơn. Áo trắng dễ phối với quần tối màu, denim hoặc short.'
        });
    }

    if (!hasAny(items, ['Bottoms', 'Quan', 'Dresses', 'Vay'])) {
        suggestions.push({
            title: 'Quần tây đen',
            category: 'Bottoms',
            color_family: 'Trung tinh',
            season: 'Bon mua',
            priority: 'high',
            reason: 'Tủ đồ cần phần dưới trung tính để kết hợp với nhiều áo và nhiều hoàn cảnh hơn, đặc biệt là công sở, họp hoặc phỏng vấn.'
        });
    }

    if (!hasAny(items, ['Outerwear', 'Khoac'])) {
        suggestions.push({
            title: 'Áo khoác mỏng',
            category: 'Outerwear',
            color_family: 'Trung tinh',
            season: 'Thu',
            priority: 'medium',
            reason: 'Một áo khoác mỏng giúp outfit linh hoạt khi trời mưa nhẹ, đi tối hoặc di chuyển bằng máy lạnh.'
        });
    }

    if (items.length >= 5 && neutralRatio < 0.25) {
        suggestions.push({
            title: 'Áo polo trắng hoặc xám',
            category: 'Tops',
            color_family: 'Trung tinh',
            season: 'Bon mua',
            priority: 'medium',
            reason: 'Tủ đồ đang thiếu màu trung tính, khiến việc phối màu và tạo outfit tự động khó ổn định. Áo polo trắng/xám vừa lịch sự vừa dễ mặc.'
        });
    }

    if (items.length >= 5 && summerCount < Math.ceil(items.length * 0.25)) {
        suggestions.push({
            title: 'Áo linen sáng màu',
            category: 'Tops',
            color_family: 'Sang mau',
            season: 'Ha',
            priority: 'medium',
            reason: 'Tủ đồ nên có thêm món thoáng, sáng màu để gợi ý tốt hơn vào ngày nóng hoặc đi du lịch biển.'
        });
    }

    if (items.length >= 6 && !items.some(item => item.category === 'Bottoms' && item.color_family === 'Toi mau')) {
        suggestions.push({
            title: 'Quần chinos tối màu',
            category: 'Bottoms',
            color_family: 'Toi mau',
            season: 'Bon mua',
            priority: 'medium',
            reason: 'Một chiếc chinos đen/navy giúp cân bằng áo sáng màu, đi học, đi làm nhẹ hoặc gặp khách đều ổn.'
        });
    }

    if (items.length >= 7 && coldCount === 0) {
        suggestions.push({
            title: 'Một món giữ ấm nhẹ',
            category: 'Outerwear',
            color_family: 'Toi mau',
            season: 'Dong',
            priority: 'low',
            reason: 'Dù không phải nhu cầu thường ngày, một món giữ ấm nhẹ giúp packing list và lịch trình lạnh chủ động hơn.'
        });
    }

    return suggestions.sort((a, b) => priorityWeight(b.priority) - priorityWeight(a.priority));
}

function buildGoalSuggestions(items, goal = 'balanced', detail = '') {
    const goalDetail = normalizeGoalDetail(detail);
    const suggestions = goal === 'sport' && goalDetail === 'football' ? [] : buildGenericSuggestions(items);

    if (goal === 'work_more') {
        if (!hasFormalTop(items)) {
            suggestions.push(makeSuggestion(
                'Áo sơ mi hoặc polo trắng/xanh nhạt',
                'Tops',
                'Trung tinh',
                'Bon mua',
                'high',
                'Mục tiêu đi làm cần một món phần trên lịch sự, dễ phối với quần dài và vẫn không quá nóng. Sơ mi hoặc polo màu sáng giúp outfit công sở sạch sẽ, chuyên nghiệp và dùng được cho họp hoặc gặp khách.',
                'Công sở',
                'Thiếu áo lịch sự cho môi trường làm việc'
            ));
        }
        if (!hasDarkBottom(items)) {
            suggestions.push(makeSuggestion(
                'Quần tây đen hoặc navy',
                'Bottoms',
                'Toi mau',
                'Bon mua',
                'high',
                'Quần dài tối màu là nền tảng cho outfit công sở vì phối được với áo trắng, áo polo, áo sơ mi và áo khoác mỏng. Món này giúp hệ thống tránh gợi ý quần short khi bạn chọn họp, phỏng vấn hoặc gặp đối tác.',
                'Công sở',
                'Thiếu quần dài tối màu'
            ));
        }
        if (shoeCount(items) === 0) {
            suggestions.push(makeSuggestion(
                'Giày loafer hoặc sneaker trắng tối giản',
                'Shoes',
                'Trung tinh',
                'Bon mua',
                'medium',
                'Một đôi giày sạch, trung tính làm outfit công sở hoàn chỉnh hơn. Nếu môi trường trẻ trung, sneaker trắng tối giản đủ linh hoạt; nếu trang trọng hơn, loafer sẽ hợp hơn.',
                'Công sở',
                'Chưa có giày để hoàn thiện outfit'
            ));
        }
    }

    if (goal === 'weekend') {
        if (!hasNeutralTop(items)) {
            suggestions.push(makeSuggestion(
                'Áo thun basic trắng hoặc xám',
                'Tops',
                'Trung tinh',
                'Bon mua',
                'high',
                'Đi chơi cuối tuần cần món dễ mặc, không kén quần và không làm outfit bị quá nghiêm túc. Áo thun basic giúp phối nhanh với jean, short hoặc quần sáng màu.',
                'Đi chơi',
                'Thiếu áo basic dễ phối'
            ));
        }
        if (!items.some(item => item.color_family === 'Pastel' || item.color_family === 'Sang mau')) {
            suggestions.push(makeSuggestion(
                'Một áo màu pastel nhẹ',
                'Tops',
                'Pastel',
                'Ha',
                'medium',
                'Tủ đồ đang thiếu màu tạo cảm giác tươi hơn khi đi chơi. Một áo pastel nhẹ giúp outfit có điểm nhấn nhưng vẫn dễ phối và lên hình mềm hơn.',
                'Đi chơi',
                'Thiếu màu sáng/pastel cho outfit cuối tuần'
            ));
        }
    }

    if (goal === 'beach_trip') {
        if (!hasBreathableTop(items)) {
            suggestions.push(makeSuggestion(
                'Áo linen hoặc áo thun cotton sáng màu',
                'Tops',
                'Sang mau',
                'Ha',
                'high',
                'Du lịch biển cần phần trên thoáng, nhẹ và nhanh khô. Áo linen hoặc cotton sáng màu giúp hợp nắng nóng, lên hình tốt và dễ xếp vali.',
                'Du lịch biển',
                'Thiếu áo thoáng mát cho biển'
            ));
        }
        if (!hasShortBottom(items)) {
            suggestions.push(makeSuggestion(
                'Quần short kaki hoặc short thể thao trung tính',
                'Bottoms',
                'Trung tinh',
                'Ha',
                'high',
                'Đi biển nên có quần short để thoải mái di chuyển, không bí nóng và hợp sandal/dép. Màu trung tính giúp phối lại với nhiều áo trong chuyến đi.',
                'Du lịch biển',
                'Thiếu quần short'
            ));
        }
        if (!hasAny(items, ['Shoes', 'Giay'])) {
            suggestions.push(makeSuggestion(
                'Dép sandal hoặc sneaker nhẹ',
                'Shoes',
                'Trung tinh',
                'Ha',
                'medium',
                'Nếu đi biển, giày dép nên dễ đi, không sợ ẩm và hợp nhiều outfit. Sandal hoặc sneaker nhẹ giúp packing list thực tế hơn.',
                'Du lịch biển',
                'Thiếu giày/dép phù hợp chuyến đi'
            ));
        }
    }

    if (goal === 'sport' && goalDetail === 'football') {
        if (!hasFootballTop(items)) {
            suggestions.push(makeSuggestion(
                'Áo đá bóng hoặc áo thể thao thoát mồ hôi',
                'Tops',
                'Sang mau',
                'Ha',
                'high',
                'Đi đá bóng cần áo nhẹ, thoát mồ hôi nhanh, không bí và không giữ nhiệt. Áo đá bóng hoặc áo training chất liệu polyester/mesh sẽ phù hợp hơn nhiều so với áo mặc hằng ngày, áo công sở hoặc áo cotton dày.',
                'Đá bóng',
                'Tủ đồ chưa có áo chuyên cho đá bóng'
            ));
        }
        if (!hasFootballBottom(items)) {
            suggestions.push(makeSuggestion(
                'Quần short đá bóng hoặc short thể thao co giãn',
                'Bottoms',
                'Trung tinh',
                'Ha',
                'high',
                'Đá bóng cần phần dưới gọn, nhẹ, dễ chạy nước rút và không vướng khi đổi hướng. Quần short đá bóng hoặc short thể thao co giãn là món nền bắt buộc để hệ thống có thể gợi ý outfit đá bóng đúng logic.',
                'Đá bóng',
                'Tủ đồ chưa có quần phù hợp vận động mạnh'
            ));
        }
        if (!hasFootballShoes(items)) {
            suggestions.push(makeSuggestion(
                'Giày đá bóng hoặc giày futsal đúng mặt sân',
                'Shoes',
                'Trung tinh',
                'Bon mua',
                'high',
                'Với đá bóng, sneaker thường không đủ đúng tính chất vì độ bám và bảo vệ chân khác nhau. Nên mua giày đinh TF cho sân cỏ nhân tạo, giày IC cho futsal/sân trong nhà hoặc mẫu phù hợp mặt sân bạn chơi thường xuyên.',
                'Đá bóng',
                'Tủ đồ chưa có giày đá bóng/futsal'
            ));
        }
    } else if (goal === 'sport') {
        if (!items.some(item => ['Tops', 'Ao'].includes(item.category) && itemHasAny(item, ['sport', 'the thao', 'jersey', 'thun', 'cotton', 'mesh']))) {
            suggestions.push(makeSuggestion(
                'Áo thể thao thoáng khí',
                'Tops',
                'Sang mau',
                'Ha',
                'high',
                'Tập luyện cần áo nhẹ, thoát mồ hôi và không giữ nhiệt. Món này giúp hệ thống gợi ý đúng hơn cho đá bóng, chạy bộ, gym thay vì dùng áo đi chơi hoặc áo công sở.',
                'Thể thao',
                'Thiếu áo chuyên cho vận động'
            ));
        }
        if (!hasSportBottom(items)) {
            suggestions.push(makeSuggestion(
                'Quần short thể thao hoặc jogger nhẹ',
                'Bottoms',
                'Trung tinh',
                'Ha',
                'high',
                'Mục tiêu thể thao cần phần dưới co giãn và dễ vận động. Short thể thao hoặc jogger nhẹ giúp outfit đúng ngữ cảnh hơn nhiều so với quần jean/quần tây.',
                'Thể thao',
                'Thiếu quần vận động'
            ));
        }
        if (shoeCount(items) === 0) {
            suggestions.push(makeSuggestion(
                'Giày chạy bộ hoặc giày training',
                'Shoes',
                'Trung tinh',
                'Bon mua',
                'medium',
                'Một đôi giày vận động giúp outfit thể thao thực tế hơn và an toàn hơn khi chạy bộ, gym hoặc chơi thể thao nhẹ.',
                'Thể thao',
                'Thiếu giày vận động'
            ));
        }
    }

    if (goal === 'party') {
        if (!hasFormalTop(items)) {
            suggestions.push(makeSuggestion(
                'Áo polo đứng form hoặc sơ mi tối giản',
                'Tops',
                'Trung tinh',
                'Bon mua',
                'high',
                'Tiệc công ty, sinh nhật hoặc gặp bạn bè vẫn cần món gọn gàng hơn áo mặc nhà. Polo đứng form hoặc sơ mi tối giản giúp outfit đủ chỉn chu mà không quá cứng.',
                'Tiệc tùng',
                'Thiếu áo chỉn chu cho sự kiện'
            ));
        }
        if (!hasDarkBottom(items)) {
            suggestions.push(makeSuggestion(
                'Quần dài tối màu dáng gọn',
                'Bottoms',
                'Toi mau',
                'Bon mua',
                'medium',
                'Quần tối màu giúp outfit tiệc bớt xuề xòa, dễ phối với áo có điểm nhấn và phù hợp nhiều mức độ trang trọng.',
                'Tiệc tùng',
                'Thiếu quần tối màu cho tiệc'
            ));
        }
    }

    if (goal === 'travel_light') {
        if (!hasNeutralTop(items)) {
            suggestions.push(makeSuggestion(
                'Áo thun/polo trung tính ít nhăn',
                'Tops',
                'Trung tinh',
                'Bon mua',
                'high',
                'Đi du lịch gọn vali cần món phối lặp được nhiều ngày. Áo trung tính ít nhăn giúp giảm số món cần mang mà vẫn tạo được nhiều outfit.',
                'Du lịch',
                'Thiếu áo đa dụng cho vali gọn'
            ));
        }
        if (!hasDarkBottom(items)) {
            suggestions.push(makeSuggestion(
                'Quần dài đa dụng màu đen/navy',
                'Bottoms',
                'Toi mau',
                'Bon mua',
                'medium',
                'Một quần dài tối màu có thể dùng khi di chuyển, đi ăn, gặp người quen hoặc đi chơi tối. Đây là món rất đáng có nếu muốn packing list gọn.',
                'Du lịch',
                'Thiếu quần đa dụng'
            ));
        }
        if (!hasOuterwear(items)) {
            suggestions.push(makeSuggestion(
                'Áo khoác mỏng chống nắng/mưa nhẹ',
                'Outerwear',
                'Trung tinh',
                'Thu',
                'medium',
                'Một áo khoác mỏng giúp xử lý nắng, mưa nhẹ, máy lạnh và buổi tối mà không làm vali quá nặng.',
                'Du lịch',
                'Thiếu lớp ngoài đa năng'
            ));
        }
    }

    return dedupeSuggestions(suggestions)
        .sort((a, b) => priorityWeight(b.priority) - priorityWeight(a.priority))
        .slice(0, 6);
}

function buildGoalAnalysis(items, goal = 'balanced', detail = '') {
    const config = goalConfigs[goal] || goalConfigs.balanced;
    const goalDetail = normalizeGoalDetail(detail);
    const footballGoal = goal === 'sport' && goalDetail === 'football';
    const total = items.length;
    const categories = countBy(items, 'category');
    const colors = countBy(items, 'color_family');
    const dominantColor = Object.entries(colors).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Chưa rõ';
    const gaps = [];
    const label = footballGoal ? 'Đá bóng' : config.label;
    const description = footballGoal
        ? 'Ưu tiên đồ chuyên cho đá bóng: giày đúng mặt sân, áo thoát mồ hôi và quần short thể thao co giãn.'
        : config.description;
    const focus = footballGoal
        ? ['giày đá bóng/futsal', 'áo đá bóng/áo training', 'quần short đá bóng', 'vớ thể thao']
        : config.focus;

    if (topCount(items) < 2) gaps.push('Thiếu áo để xoay vòng outfit.');
    if (bottomCount(items) < 2) gaps.push('Thiếu quần/váy để tạo nhiều combo.');
    if (shoeCount(items) === 0) gaps.push('Chưa có giày trong tủ đồ.');
    if (!hasOuterwear(items)) gaps.push('Chưa có lớp ngoài cho mưa nhẹ, máy lạnh hoặc buổi tối.');

    if (goal === 'work_more' && !hasFormalTop(items)) gaps.push('Mục tiêu công sở còn thiếu áo lịch sự.');
    if (goal === 'beach_trip' && !hasShortBottom(items)) gaps.push('Mục tiêu du lịch biển còn thiếu quần short.');
    if (goal === 'sport' && !hasSportBottom(items)) gaps.push('Mục tiêu thể thao còn thiếu quần vận động.');
    if (goal === 'sport' && goalDetail === 'football' && !hasFootballTop(items)) gaps.push('Đá bóng còn thiếu áo đá bóng hoặc áo thể thao thoát mồ hôi.');
    if (goal === 'sport' && goalDetail === 'football' && !hasFootballBottom(items)) gaps.push('Đá bóng còn thiếu quần short đá bóng hoặc short thể thao co giãn.');
    if (goal === 'sport' && goalDetail === 'football' && !hasFootballShoes(items)) gaps.push('Đá bóng còn thiếu giày đá bóng/futsal đúng mặt sân.');

    return {
        goal,
        detail: goalDetail,
        label,
        description,
        focus,
        totalItems: total,
        categoryCounts: categories,
        dominantColor,
        gaps: gaps.slice(0, 5),
        summary: total === 0
            ? 'Tủ đồ đang trống, nên bắt đầu bằng áo basic, quần trung tính và một đôi giày dễ phối.'
            : `Tủ đồ có ${total} món, màu xuất hiện nhiều nhất là ${dominantColor}. Hệ thống ưu tiên đề xuất món giúp mục tiêu "${label}" thực tế hơn.`
    };
}

function buildWardrobeGapSuggestions(items, goal = 'balanced', detail = '') {
    return buildGoalSuggestions(items, goal, detail);
}

async function buildAiWishlistSuggestions({ items, goal, detail, user, styleProfile, bodyProfile, ruleSuggestions, analysis }) {
    const config = goalConfigs[goal] || goalConfigs.balanced;
    const wardrobeSummary = items.slice(0, 80).map(summarizeWardrobeItem);
    const profileSummary = summarizeProfile(user, styleProfile, bodyProfile);

    const completion = await withGroqRotation(groq => groq.chat.completions.create({
        model: process.env.GROQ_TEXT_MODEL || 'qwen/qwen3.8-27b',
        temperature: 0.35,
        max_tokens: 1400,
        response_format: { type: 'json_object' },
        messages: [
            {
                role: 'system',
                content: [
                    'Bạn là chuyên gia stylist cá nhân và tư vấn mua sắm tủ đồ.',
                    'Nhiệm vụ: gợi ý vài kiểu món người dùng nên mua ngoài đời để lấp khoảng trống tủ đồ, không gợi ý mua bừa.',
                    'Ưu tiên tính thực tế: đúng mục tiêu mặc đồ, dễ phối với tủ hiện có, hợp hồ sơ cá nhân, tránh trùng món đã có nhiều.',
                    'Chỉ trả về JSON hợp lệ, không markdown, không giải thích ngoài JSON.'
                ].join(' ')
            },
            {
                role: 'user',
                content: JSON.stringify({
                    output_schema: {
                        suggestions: [
                            {
                                title: 'Tên món nên mua, ví dụ: Áo polo trắng',
                                category: 'Tops | Bottoms | Outerwear | Dresses | Shoes | Accessories',
                                color_family: 'Trung tinh | Sang mau | Toi mau | Pastel | Noi bat',
                                season: 'Bon mua | Ha | Thu | Dong',
                                priority: 'high | medium | low',
                                match: 'Ngữ cảnh phù hợp ngắn',
                                missingSignal: 'Khoảng trống cụ thể trong tủ đồ',
                                reason: 'Lý do tư vấn bằng tiếng Việt có dấu, như chuyên gia stylist'
                            }
                        ],
                        analysisNote: 'Nhận xét ngắn về chiến lược mua sắm'
                    },
                    rules: [
                        'Trả tối đa 6 gợi ý.',
                        'Không gợi ý món quá giống thứ tủ đồ đã có dư.',
                        'Nếu mục tiêu là thể thao, ưu tiên đồ vận động, vải thoáng, giày phù hợp; không gợi ý đồ tiệc hoặc công sở.',
                        'Nếu chi tiết là football/đá bóng, ưu tiên áo đá bóng hoặc áo thể thao thoát mồ hôi, quần short đá bóng/thể thao và giày đá bóng hoặc futsal đúng mặt sân; không thay bằng sneaker thời trang.',
                        'Nếu mục tiêu là công sở, ưu tiên món lịch sự, trung tính, form gọn.',
                        'Nếu mục tiêu là du lịch biển, ưu tiên đồ nhẹ, sáng màu, short, sandal hoặc món chống nắng mỏng.',
                        'Nếu tủ đồ đã khá đủ, chỉ gợi ý món thật sự nâng chất lượng phối đồ.'
                    ],
                    goal: {
                        code: goal,
                        label: config.label,
                        description: config.description,
                        focus: config.focus,
                        detail: normalizeGoalDetail(detail),
                        detailText: detail || ''
                    },
                    wardrobe_analysis: analysis,
                    rule_baseline: ruleSuggestions,
                    user_profile: profileSummary,
                    wardrobe_items: wardrobeSummary
                })
            }
        ]
    }));

    const parsed = parseJsonObject(completion.choices?.[0]?.message?.content);
    const aiSuggestions = Array.isArray(parsed.suggestions) ? parsed.suggestions : [];
    const sanitizedAiSuggestions = aiSuggestions.map(sanitizeSuggestion).filter(Boolean);
    const pinnedRuleSuggestions = goal === 'sport' && normalizeGoalDetail(detail) === 'football'
        ? ruleSuggestions
        : [];
    const suggestions = dedupeSuggestions([...pinnedRuleSuggestions, ...sanitizedAiSuggestions])
        .sort((a, b) => priorityWeight(b.priority) - priorityWeight(a.priority))
        .slice(0, 6);

    if (suggestions.length === 0) {
        throw new Error('AI returned no valid wishlist suggestions');
    }

    return {
        suggestions,
        analysis: {
            ...analysis,
            aiNote: limitText(parsed.analysisNote, 300)
        }
    };
}

async function buildWishlistSuggestions({ items, goal, detail, mode, user, styleProfile, bodyProfile }) {
    const safeMode = mode === 'rule' ? 'rule' : 'ai';
    const ruleSuggestions = buildWardrobeGapSuggestions(items, goal, detail);
    const analysis = buildGoalAnalysis(items, goal, detail);

    if (safeMode === 'rule') {
        return {
            suggestions: ruleSuggestions,
            analysis,
            mode: 'rule',
            source: 'rule',
            fallback: false
        };
    }

    try {
        const aiResult = await buildAiWishlistSuggestions({
            items,
            goal,
            detail,
            user,
            styleProfile,
            bodyProfile,
            ruleSuggestions,
            analysis
        });

        return {
            ...aiResult,
            mode: 'ai',
            source: 'ai',
            fallback: false
        };
    } catch (error) {
        console.warn('AI wishlist fallback:', error?.message || error);
        return {
            suggestions: ruleSuggestions,
            analysis: {
                ...analysis,
                aiNote: 'AI chưa khả dụng nên hệ thống đang dùng rule fallback để vẫn có gợi ý ổn định.'
            },
            mode: 'ai',
            source: 'rule_fallback',
            fallback: true,
            aiError: publicAiError(error)
        };
    }
}

const listWishlist = async (req, res) => {
    try {
        const userId = userIdOf(req);
        const status = req.query.status || 'open';
        const query = { userId };
        if (status !== 'all') query.status = status;

        const items = await WishlistItem.find(query).sort({ status: 1, createdAt: -1 }).lean();
        items.sort((a, b) => priorityWeight(b.priority) - priorityWeight(a.priority) || new Date(b.createdAt) - new Date(a.createdAt));
        res.json({ items });
    } catch (error) {
        console.error('Wishlist load error:', error);
        res.status(500).json({ error: 'Lỗi server khi tải danh sách cần mua' });
    }
};

const getSuggestions = async (req, res) => {
    try {
        const userId = userIdOf(req);
        const goal = req.query.goal || 'balanced';
        const detail = req.query.detail || '';
        const mode = req.query.mode === 'rule' ? 'rule' : 'ai';
        const [wardrobeItems, openItems, user, styleProfile, bodyProfile] = await Promise.all([
            WardrobeItem.find({ userId }),
            WishlistItem.find({ userId, status: 'open' }),
            User.findById(userId).lean(),
            StyleProfile.findOne({ userId }).lean(),
            BodyProfile.findOne({ userId }).lean()
        ]);
        const openKeys = new Set(openItems.map(item => `${item.title}|${item.category}`.toLowerCase()));
        const result = await buildWishlistSuggestions({
            items: wardrobeItems,
            goal,
            detail,
            mode,
            user,
            styleProfile,
            bodyProfile
        });
        const suggestions = result.suggestions
            .filter(item => !openKeys.has(`${item.title}|${item.category}`.toLowerCase()));

        res.json({
            ...result,
            suggestions,
            goals: goalConfigs,
            openItems
        });
    } catch (error) {
        console.error('Wishlist suggestions error:', error);
        res.status(500).json({ error: 'Lỗi server khi tạo gợi ý cần mua' });
    }
};

const createWishlistItem = async (req, res) => {
    try {
        const userId = userIdOf(req);
        const item = await WishlistItem.create({
            userId,
            title: String(req.body.title || '').trim(),
            category: req.body.category || 'Tops',
            color_family: req.body.color_family || 'Trung tinh',
            season: req.body.season || 'Bon mua',
            priority: req.body.priority || 'medium',
            reason: String(req.body.reason || '').trim(),
            source: req.body.source || 'manual'
        });

        res.status(201).json({ message: 'Đã thêm vào danh sách cần mua', item });
    } catch (error) {
        console.error('Create wishlist error:', error);
        res.status(500).json({ error: 'Lỗi server khi thêm món cần mua' });
    }
};

const importSuggestions = async (req, res) => {
    try {
        const userId = userIdOf(req);
        const goal = req.body.goal || 'balanced';
        const detail = req.body.detail || '';
        const mode = req.body.mode === 'rule' ? 'rule' : 'ai';
        const [wardrobeItems, openItems, user, styleProfile, bodyProfile] = await Promise.all([
            WardrobeItem.find({ userId }),
            WishlistItem.find({ userId, status: 'open' }),
            User.findById(userId).lean(),
            StyleProfile.findOne({ userId }).lean(),
            BodyProfile.findOne({ userId }).lean()
        ]);
        const openKeys = new Set(openItems.map(item => `${item.title}|${item.category}`.toLowerCase()));
        const result = await buildWishlistSuggestions({
            items: wardrobeItems,
            goal,
            detail,
            mode,
            user,
            styleProfile,
            bodyProfile
        });
        const itemSource = result.source === 'ai' ? 'ai' : 'wardrobe_gap';
        const docs = result.suggestions
            .filter(item => !openKeys.has(`${item.title}|${item.category}`.toLowerCase()))
            .map(item => ({ ...item, userId, source: itemSource }));

        const created = docs.length > 0 ? await WishlistItem.insertMany(docs) : [];
        res.status(201).json({
            message: `Đã thêm ${created.length} gợi ý cần mua`,
            items: created,
            mode: result.mode,
            source: result.source,
            fallback: result.fallback
        });
    } catch (error) {
        console.error('Import wishlist suggestions error:', error);
        res.status(500).json({ error: 'Lỗi server khi thêm gợi ý cần mua' });
    }
};

const updateWishlistItem = async (req, res) => {
    try {
        const userId = userIdOf(req);
        const allowed = ['title', 'category', 'color_family', 'season', 'priority', 'reason', 'status'];
        const update = {};
        allowed.forEach(field => {
            if (req.body[field] !== undefined) update[field] = req.body[field];
        });

        const item = await WishlistItem.findOneAndUpdate(
            { _id: req.params.id, userId },
            update,
            { new: true }
        );
        if (!item) return res.status(404).json({ error: 'Không tìm thấy món cần mua' });

        res.json({ message: 'Đã cập nhật danh sách cần mua', item });
    } catch (error) {
        console.error('Update wishlist error:', error);
        res.status(500).json({ error: 'Lỗi server khi cập nhật món cần mua' });
    }
};

const deleteWishlistItem = async (req, res) => {
    try {
        const userId = userIdOf(req);
        const item = await WishlistItem.findOneAndDelete({ _id: req.params.id, userId });
        if (!item) return res.status(404).json({ error: 'Không tìm thấy món cần mua' });
        res.json({ message: 'Đã xoá món cần mua' });
    } catch (error) {
        console.error('Delete wishlist error:', error);
        res.status(500).json({ error: 'Lỗi server khi xoá món cần mua' });
    }
};

module.exports = {
    listWishlist,
    getSuggestions,
    createWishlistItem,
    importSuggestions,
    updateWishlistItem,
    deleteWishlistItem
};
