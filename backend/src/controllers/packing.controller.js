const WardrobeItem = require('../models/WardrobeItem');
const { calculateColorHarmonyScore } = require('../services/colorTheory');
const { fetchForecastWeather } = require('../services/weatherClient');

const TOP_CATEGORIES = new Set(['Tops', 'Ao']);
const OUTER_CATEGORIES = new Set(['Outerwear', 'Khoac']);
const BOTTOM_CATEGORIES = new Set(['Bottoms', 'Quan', 'Dresses', 'Vay']);
const SHOE_CATEGORIES = new Set(['Shoes', 'Giay']);

function normalizeText(value = '') {
    return String(value).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function clamp(value, min = 0, max = 100) {
    return Math.min(max, Math.max(min, Math.round(value)));
}

function toPublicItem(item) {
    if (!item) return null;
    return {
        _id: item._id,
        originalName: item.originalName,
        image_url: item.image_url,
        category: item.category,
        style: item.style,
        color_family: item.color_family,
        material: item.material,
        length: item.length,
        warmth_level: item.warmth_level,
        isFavorite: item.isFavorite
    };
}

function primaryColor(item) {
    return item?.hex_colors?.[0] || '#d1d5db';
}

function isTop(item) {
    return TOP_CATEGORIES.has(item.category);
}

function isOuter(item) {
    return OUTER_CATEGORIES.has(item.category);
}

function isBottom(item) {
    return BOTTOM_CATEGORIES.has(item.category);
}

function isShoe(item) {
    return SHOE_CATEGORIES.has(item.category);
}

function isShortBottom(item) {
    const text = normalizeText(`${item?.originalName || ''} ${item?.length || ''} ${(item?.detected_tags || []).join(' ')}`);
    return item?.length === 'Ngan' || text.includes('short') || text.includes('dui') || text.includes('ngan');
}

function isBreathable(item) {
    const material = normalizeText(item?.material || '');
    return ['cotton', 'linen', 'lanh', 'thun', 'polyester'].some(key => material.includes(key));
}

function inferTripContext(tripType, destination = '', customOccasion = '') {
    const text = normalizeText(`${tripType || ''} ${destination || ''} ${customOccasion || ''}`);
    if (text.includes('bien') || text.includes('beach') || text.includes('dao')) return 'beach';
    if (text.includes('cong tac') || text.includes('business') || text.includes('hop') || text.includes('khach hang')) return 'business';
    if (text.includes('lanh') || text.includes('da lat') || text.includes('nui')) return 'cool';
    if (text.includes('nghi duong') || text.includes('resort')) return 'resort';
    return 'city';
}

function scoreItemForWeather(item, weather) {
    if (!weather) return 78;
    let score = 82;
    const warm = Number(item.warmth_level || 2);

    if (weather.isHot || Number(weather.feelsLike) >= 30) {
        if (isOuter(item)) score -= 32;
        if (warm >= 4) score -= 24;
        if (item.season === 'Dong') score -= 18;
        if (['Ha', 'Bon mua'].includes(item.season)) score += 8;
        if (item.length === 'Ngan' && isBottom(item)) score += 10;
        if (isBreathable(item)) score += 8;
    }

    if (weather.isCool || Number(weather.feelsLike) <= 20) {
        if (isOuter(item)) score += 14;
        if (warm >= 3) score += 10;
        if (['Thu', 'Dong', 'Bon mua'].includes(item.season)) score += 8;
        if (item.season === 'Ha') score -= 8;
        if (item.length === 'Ngan') score -= 18;
    }

    if (weather.isRain) {
        if (isOuter(item)) score += 8;
        if (isShoe(item)) score += 4;
        if (['Thu', 'Dong', 'Bon mua'].includes(item.season)) score += 4;
        if (isShortBottom(item)) score -= 8;
    }

    return clamp(score);
}

function scoreContext(item, context) {
    if (!item) return 50;
    let score = 70;
    const style = item.style;
    const text = normalizeText(`${item.originalName || ''} ${item.material || ''}`);

    if (context === 'beach') {
        if (isOuter(item)) score -= 35;
        if (isShortBottom(item)) score += 20;
        if (item.length === 'Dai' && isBottom(item)) score -= 18;
        if (isBreathable(item)) score += 12;
        if (style === 'Formal') score -= 20;
    } else if (context === 'business') {
        if (style === 'Formal' || style === 'Minimalist') score += 24;
        if (isShortBottom(item)) score -= 42;
        if (style === 'Streetwear' || style === 'Sporty') score -= 12;
    } else if (context === 'cool') {
        if (isOuter(item)) score += 25;
        if (item.length === 'Dai') score += 8;
    } else if (context === 'resort') {
        if (isBreathable(item)) score += 10;
        if (['Sang mau', 'Pastel', 'Noi bat'].includes(item.color_family)) score += 7;
    } else {
        if (item.occasion === 'Hang ngay' || style === 'Casual' || style === 'Minimalist') score += 12;
    }

    if (text.includes('wool') || text.includes('len')) score += context === 'cool' ? 8 : -8;
    return clamp(score);
}

function scorePair(top, bottom, weather, context, usage) {
    const colorScore = calculateColorHarmonyScore(primaryColor(top), primaryColor(bottom));
    const weatherScore = Math.round((scoreItemForWeather(top, weather) + scoreItemForWeather(bottom, weather)) / 2);
    const contextScore = Math.round((scoreContext(top, context) + scoreContext(bottom, context)) / 2);
    const reusePenalty = (usage.get(String(top._id)) || 0) * 16 + (usage.get(String(bottom._id)) || 0) * 7;
    const favoriteBoost = (top.isFavorite ? 4 : 0) + (bottom.isFavorite ? 3 : 0);
    return clamp(colorScore * 0.28 + weatherScore * 0.34 + contextScore * 0.38 + favoriteBoost - reusePenalty);
}

function chooseBestOutfit(tops, bottoms, shoes, outers, weather, context, usage) {
    let best = null;

    for (const top of tops) {
        for (const bottom of bottoms) {
            const score = scorePair(top, bottom, weather, context, usage);
            if (!best || score > best.score) {
                best = { top, bottom, score };
            }
        }
    }

    if (!best) return null;

    const shouldAddOuter = weather?.isRain || weather?.isCool || Number(weather?.feelsLike) <= 22 || context === 'cool';
    const outer = shouldAddOuter
        ? [...outers].sort((a, b) => scoreItemForWeather(b, weather) + scoreContext(b, context) - scoreItemForWeather(a, weather) - scoreContext(a, context))[0]
        : null;
    const shoe = [...shoes].sort((a, b) => scoreItemForWeather(b, weather) + scoreContext(b, context) - scoreItemForWeather(a, weather) - scoreContext(a, context))[0] || null;

    usage.set(String(best.top._id), (usage.get(String(best.top._id)) || 0) + 1);
    usage.set(String(best.bottom._id), (usage.get(String(best.bottom._id)) || 0) + 1);
    if (outer) usage.set(String(outer._id), (usage.get(String(outer._id)) || 0) + 1);
    if (shoe) usage.set(String(shoe._id), (usage.get(String(shoe._id)) || 0) + 1);

    return { ...best, outer, shoe };
}

function buildReason(outfit, weather, context) {
    const temp = weather && Number.isFinite(Number(weather.feelsLike)) ? `${Math.round(weather.feelsLike)}°C` : 'thời tiết dự báo';
    const weatherPart = weather
        ? `${temp}${weather.description ? `, ${weather.description}` : ''}`
        : 'chưa có dữ liệu thời tiết chính xác';
    const contextLabel = {
        beach: 'đi biển hoặc nghỉ mát',
        business: 'công tác/gặp gỡ lịch sự',
        cool: 'đi nơi mát hoặc lạnh',
        resort: 'nghỉ dưỡng',
        city: 'du lịch linh hoạt'
    }[context] || 'chuyến đi';

    return `Bộ này hợp cho ${contextLabel}: phần trên và phần dưới phối màu ổn, độ ấm vừa với ${weatherPart}. ${outfit.outer ? 'Có thêm lớp ngoài để phòng mưa/lạnh nhẹ. ' : ''}Vali ưu tiên dùng lại quần và lớp ngoài để giảm số món cần mang.`;
}

function uniqueItems(items) {
    const map = new Map();
    items.filter(Boolean).forEach(item => map.set(String(item._id), item));
    return [...map.values()];
}

function essentialsForTrip(days, weatherList, context) {
    const hasRain = weatherList.some(item => item?.isRain);
    const hotDays = weatherList.filter(item => item?.isHot || Number(item?.feelsLike) >= 30).length;
    const list = [
        { label: `Đồ lót: ${days + 1} bộ`, note: 'Thêm 1 bộ dự phòng cho chuyến đi.' },
        { label: `Tất/vớ: ${Math.max(2, days)} đôi`, note: 'Giảm nếu chủ yếu đi dép hoặc đi biển.' },
        { label: 'Đồ ngủ gọn nhẹ', note: days > 2 ? 'Ưu tiên chất liệu nhanh khô.' : 'Một bộ là đủ.' },
        { label: 'Túi đồ bẩn', note: 'Tách đồ đã mặc khỏi đồ sạch.' }
    ];

    if (hasRain) list.push({ label: 'Ô nhỏ hoặc áo mưa mỏng', note: 'Dự báo có khả năng mưa trong lịch trình.' });
    if (hotDays > 0 || context === 'beach') list.push({ label: 'Kem chống nắng và kính mát', note: 'Phù hợp ngày nắng/nóng hoặc đi biển.' });
    if (context === 'business') list.push({ label: 'Thắt lưng/phụ kiện lịch sự', note: 'Giúp outfit công tác hoàn chỉnh hơn.' });
    return list;
}

async function generatePackingList(req, res) {
    try {
        const userId = req.user?._id;
        const days = Math.min(14, Math.max(1, Number(req.body.days) || 3));
        const startDate = req.body.startDate ? new Date(req.body.startDate) : new Date();
        const destination = req.body.destination || {};
        const customDestination = String(req.body.customDestination || '').trim();
        const destinationLabel = customDestination || destination.label || 'Điểm đến';
        const hasCustomDestination = Boolean(customDestination);
        const context = inferTripContext(req.body.tripType, `${destinationLabel} ${destination.detail || ''}`, req.body.customOccasion);

        const items = await WardrobeItem.find({ userId }).sort({ isFavorite: -1, createdAt: -1 });
        const tops = items.filter(item => isTop(item));
        const outers = items.filter(item => isOuter(item));
        const bottoms = items.filter(item => isBottom(item));
        const shoes = items.filter(item => isShoe(item));

        if (tops.length === 0 || bottoms.length === 0) {
            return res.status(400).json({
                error: 'Tủ đồ cần ít nhất 1 áo và 1 quần/váy để tạo packing list.'
            });
        }

        const weatherList = [];
        for (let index = 0; index < days; index += 1) {
            const target = new Date(startDate);
            target.setDate(target.getDate() + index);
            target.setHours(12, 0, 0, 0);
            const forecast = await fetchForecastWeather({
                city: hasCustomDestination ? `${customDestination},VN` : (destination.city || 'Quy Nhon,VN'),
                lat: hasCustomDestination ? undefined : destination.lat,
                lon: hasCustomDestination ? undefined : destination.lon,
                label: destinationLabel,
                targetAt: target.toISOString()
            });
            weatherList.push(forecast);
        }

        const usage = new Map();
        const outfits = [];
        for (let index = 0; index < days; index += 1) {
            const date = new Date(startDate);
            date.setDate(date.getDate() + index);
            const weather = weatherList[index];
            const outfit = chooseBestOutfit(tops, bottoms, shoes, outers, weather, context, usage);
            if (!outfit) continue;

            outfits.push({
                day: index + 1,
                date: date.toISOString(),
                weather,
                score: outfit.score,
                reason: buildReason(outfit, weather, context),
                top: toPublicItem(outfit.top),
                bottom: toPublicItem(outfit.bottom),
                outer: toPublicItem(outfit.outer),
                shoe: toPublicItem(outfit.shoe)
            });
        }

        const packedTops = uniqueItems(outfits.flatMap(item => [item.top]));
        const packedBottoms = uniqueItems(outfits.flatMap(item => [item.bottom]));
        const packedOuters = uniqueItems(outfits.flatMap(item => [item.outer]));
        const packedShoes = uniqueItems(outfits.flatMap(item => [item.shoe]));
        const essentials = essentialsForTrip(days, weatherList, context);

        const hasRain = weatherList.some(item => item?.isRain);
        const avgTemp = weatherList.filter(Boolean).length
            ? Math.round(weatherList.filter(Boolean).reduce((sum, item) => sum + Number(item.feelsLike || item.temp || 0), 0) / weatherList.filter(Boolean).length)
            : null;

        return res.json({
            destination: destinationLabel,
            days,
            startDate: startDate.toISOString(),
            context,
            weatherSummary: {
                avgTemp,
                hasRain,
                label: avgTemp ? `${avgTemp}°C trung bình${hasRain ? ', có ngày mưa' : ''}` : 'Chưa có dự báo'
            },
            outfits,
            packingList: [
                { group: 'Áo', count: packedTops.length, items: packedTops },
                { group: 'Quần/Váy', count: packedBottoms.length, items: packedBottoms },
                { group: 'Áo khoác/lớp ngoài', count: packedOuters.length, items: packedOuters },
                { group: 'Giày', count: packedShoes.length, items: packedShoes }
            ],
            essentials,
            tips: [
                days >= 4 ? 'Chuyến đi dài nên ưu tiên quần/lớp ngoài có thể mặc lại để vali nhẹ hơn.' : 'Chuyến đi ngắn chỉ cần mang đúng outfit theo ngày và một món dự phòng nhỏ.',
                hasRain ? 'Có ngày mưa, hãy để áo mưa/ô ở ngăn dễ lấy.' : 'Dự báo không mưa rõ rệt, có thể giảm đồ chống nước.',
                context === 'beach' ? 'Đi biển nên ưu tiên chất liệu thoáng, màu sáng và đồ nhanh khô.' : 'Giữ bảng màu trung tính để các món dễ phối chéo.'
            ]
        });
    } catch (error) {
        console.error('Packing list error:', error);
        return res.status(500).json({ error: 'Không thể tạo kế hoạch xếp hành lý.' });
    }
}

module.exports = {
    generatePackingList
};
