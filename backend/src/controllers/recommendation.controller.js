const WardrobeItem = require('../models/WardrobeItem');
const Outfit = require('../models/Outfit');
const User = require('../models/User');
const WearLog = require('../models/WearLog');
const RecommendationFeedback = require('../models/RecommendationFeedback');
const { calculateColorHarmonyScore } = require('../services/colorTheory');
const { getGroqApiKeys, withGroqRotation } = require('../services/groqClient');
const { fetchCurrentWeather } = require('../services/weatherClient');
const { buildFengShuiContext, scoreFengShuiOutfit } = require('../services/fengShui.service');
const { getPersonalizationProfile, applyPersonalization } = require('../services/personalization.service');

const topCategories = ['Tops', 'Outerwear', 'Ao', 'Khoac'];
const bottomCategories = ['Bottoms', 'Dresses', 'Quan', 'Vay'];
const shoeCategories = ['Shoes', 'Giay'];

function itemId(item) {
    return item?._id?.toString();
}

function primaryColor(item) {
    return item?.hex_colors?.[0] || null;
}

function normalizeText(value = '') {
    return String(value).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function isShortBottom(item) {
    if (!item) return false;
    const name = normalizeText(`${item.originalName || ''} ${item.length || ''} ${item.detected_tags?.join(' ') || ''}`);
    return item.length === 'Ngan' || name.includes('short') || name.includes('dui') || name.includes('ngan');
}

function isOuterwear(item) {
    if (!item) return false;
    return item.category === 'Outerwear' || normalizeText(item.originalName || '').includes('ao khoac');
}

function isFormalStyle(item) {
    return ['Formal', 'Minimalist'].includes(item?.style);
}

function isHeavyOuterwear(item) {
    if (!item) return false;
    const material = normalizeText(`${item.material || ''} ${item.detected_tags?.join(' ') || ''}`);
    return isOuterwear(item) && (
        item.warmth_level >= 3 ||
        item.season === 'Dong' ||
        material.includes('len') ||
        material.includes('wool') ||
        material.includes('ni') ||
        material.includes('fleece')
    );
}

function isBreathableTop(item) {
    if (!item) return false;
    const text = normalizeText(`${item.material || ''} ${item.originalName || ''} ${item.detected_tags?.join(' ') || ''}`);
    return item.category === 'Tops' && (
        item.warmth_level <= 2 ||
        item.season === 'Ha' ||
        text.includes('cotton') ||
        text.includes('linen') ||
        text.includes('lanh') ||
        text.includes('thun')
    );
}

function isBrightShoe(item) {
    return Boolean(item && shoeCategories.includes(item.category) && ['Sang mau', 'Tuoi sang', 'Pastel', 'Noi bat'].includes(item.color_family));
}

function clampScore(value) {
    const score = Number(value);
    if (!Number.isFinite(score)) return 0;
    return Math.min(100, Math.max(0, Math.round(score)));
}

function safeScore(value, fallback = 75) {
    const score = Number(value);
    return Number.isFinite(score) ? clampScore(score) : fallback;
}

function sanitizeScores(scores = {}) {
    const colorScore = safeScore(scores.colorScore);
    const occasionScore = safeScore(scores.occasionScore);
    const weatherScore = safeScore(scores.weatherScore);
    const recencyScore = safeScore(scores.recencyScore, 90);
    const fengShuiScore = scores.fengShuiScore === null || scores.fengShuiScore === undefined
        ? null
        : safeScore(scores.fengShuiScore, 75);
    const personalizationAdjustment = Number.isFinite(Number(scores.personalizationAdjustment))
        ? Math.round(Number(scores.personalizationAdjustment))
        : 0;
    const weightedFallback = colorScore * 0.22 + occasionScore * 0.42 + weatherScore * 0.24 + recencyScore * 0.12;
    const rawTotal = Number(scores.totalScore);
    const shouldRecalculateTotal = !Number.isFinite(rawTotal) || (rawTotal === 0 && weightedFallback > 0);

    return {
        ...scores,
        colorScore,
        occasionScore,
        weatherScore,
        recencyScore,
        fengShuiScore,
        personalizationAdjustment,
        personalizationNotes: Array.isArray(scores.personalizationNotes) ? scores.personalizationNotes.slice(0, 2) : [],
        totalScore: safeScore(shouldRecalculateTotal ? weightedFallback : rawTotal),
        penalty: Number.isFinite(scores.penalty) ? scores.penalty : 0
    };
}

function hasInvalidScoreText(value = '') {
    const text = String(value);
    return /\bNaN\b|undefined|null\/100/i.test(text);
}

function hasMojibakeText(value = '') {
    return /[\u00c3\u00c4\u00c6\u00c5]|\u00e1[\u00ba\u00bb]/.test(String(value));
}

function wishlistGoalForProfile(profile) {
    if (profile.context === 'sport') return 'sport';
    if (profile.context === 'beach') return 'beach_trip';
    if (profile.context === 'formal') return 'work_more';
    if (profile.context === 'party') return 'party';
    return 'balanced';
}

function wishlistDetailForProfile(profile) {
    if (profile.context === 'sport' && profile.subtype === 'football') return 'football';
    if (profile.context === 'sport' && profile.subtype === 'running') return 'running';
    if (profile.context === 'sport' && profile.subtype === 'gym') return 'gym';
    return '';
}

function scoreWeatherItem(item, weather) {
    if (!item || !weather || !Number.isFinite(weather.feelsLike)) return 75;

    let score = 88;
    const material = normalizeText(item.material || '');

    if (weather.isHot) {
        if (isOuterwear(item)) score -= 35;
        if (item.warmth_level >= 4) score -= 28;
        if (item.season === 'Dong') score -= 22;
        if (['Ha', 'Bon mua'].includes(item.season)) score += 8;
        if (material.includes('len') || material.includes('wool') || material.includes('ni')) score -= 24;
        if (item.length === 'Dai') score -= 5;
        if (item.length === 'Ngan' && !isOuterwear(item)) score += 6;
    } else if (weather.isWarm) {
        if (isOuterwear(item)) score -= 18;
        if (item.warmth_level >= 4) score -= 16;
        if (['Ha', 'Bon mua'].includes(item.season)) score += 5;
    } else if (weather.isCool) {
        if (item.length === 'Ngan') score -= 14;
        if (item.warmth_level <= 1) score -= 10;
        if (isOuterwear(item)) score += 8;
        if (['Thu', 'Dong', 'Bon mua'].includes(item.season)) score += 7;
        if (item.season === 'Ha') score -= 8;
    }

    if (weather.isRain) {
        if (isOuterwear(item)) score += 8;
        if (item.length === 'Ngan') score -= 10;
        if (['Thu', 'Dong', 'Bon mua'].includes(item.season)) score += 4;
    }

    return clampScore(score);
}

function scoreRecency(item) {
    if (Array.isArray(item)) {
        const validItems = item.filter(Boolean);
        if (!validItems.length) return 90;
        return Math.round(validItems.reduce((sum, entry) => sum + scoreRecency(entry), 0) / validItems.length);
    }

    if (!item?.last_worn_date) return 90;
    const days = Math.floor((Date.now() - new Date(item.last_worn_date).getTime()) / (1000 * 60 * 60 * 24));
    if (days >= 14) return 100;
    if (days >= 7) return 85;
    if (days >= 3) return 70;
    return 45;
}

function buildRecentUsage(recentOutfits = []) {
    const itemUseCount = new Map();
    const topUseCount = new Map();
    const pairUseCount = new Map();
    const lastOutfitIds = new Set();

    recentOutfits.forEach((outfit, index) => {
        const ids = (outfit.items || []).map(value => value?.toString?.() || String(value)).filter(Boolean);
        ids.forEach(id => {
            itemUseCount.set(id, (itemUseCount.get(id) || 0) + 1);
            if (index === 0) lastOutfitIds.add(id);
        });

        if (ids[0]) topUseCount.set(ids[0], (topUseCount.get(ids[0]) || 0) + 1);
        if (ids[0] && ids[1]) {
            pairUseCount.set(`${ids[0]}:${ids[1]}`, (pairUseCount.get(`${ids[0]}:${ids[1]}`) || 0) + 1);
        }
    });

    return { itemUseCount, topUseCount, pairUseCount, lastOutfitIds };
}

function applyDiversity(scores, top, bottom, shoes, recentUsage) {
    const normalizedScores = sanitizeScores(scores);
    if (!recentUsage) return normalizedScores;

    const ids = [top, bottom, shoes].filter(Boolean).map(item => itemId(item));
    const pairKey = `${itemId(top)}:${itemId(bottom)}`;
    let diversityPenalty = 0;
    const diversityNotes = [];

    ids.forEach(id => {
        const used = recentUsage.itemUseCount.get(id) || 0;
        if (used > 0) diversityPenalty += Math.min(18, used * 5);
        if (recentUsage.lastOutfitIds.has(id)) diversityPenalty += 8;
    });

    const samePairCount = recentUsage.pairUseCount.get(pairKey) || 0;
    if (samePairCount > 0) {
        diversityPenalty += 34;
        diversityNotes.push('Hệ thống giảm điểm combo đã xuất hiện gần đây để tránh gợi ý lặp lại.');
    }

    const topRepeatCount = recentUsage.topUseCount.get(itemId(top)) || 0;
    if (topRepeatCount >= 2) {
        diversityPenalty += 14;
        diversityNotes.push('Món phần trên này đã được gợi ý nhiều lần, nên ưu tiên xoay vòng món khác nếu vẫn hợp ngữ cảnh.');
    }

    if (diversityPenalty > 0 && diversityNotes.length === 0) {
        diversityNotes.push('Một vài món đã dùng gần đây nên điểm được cân bằng lại để outfit linh hoạt hơn.');
    }

    return {
        ...normalizedScores,
        diversityPenalty,
        diversityNotes,
        totalScore: clampScore(normalizedScores.totalScore - diversityPenalty)
    };
}

function publicOutfit(outfitDoc) {
    const items = outfitDoc.items || [];
    return {
        _id: outfitDoc._id,
        top: items[0] || null,
        bottom: items[1] || null,
        shoes: items[2] || null,
        occasion: outfitDoc.occasion,
        source: outfitDoc.source,
        explanation: outfitDoc.explanation,
        scores: sanitizeScores(outfitDoc.scores),
        isFavorite: outfitDoc.isFavorite,
        wornDate: outfitDoc.wornDate,
        createdAt: outfitDoc.createdAt
    };
}

function normalizeRecommendationResult(result, candidates) {
    if (result?.outfit) {
        return {
            source: result.source || 'scoring',
            outfit: result.outfit
        };
    }

    if (result?.top && result?.bottom) {
        return {
            source: result.source || 'scoring',
            outfit: result
        };
    }

    return {
        source: 'scoring',
        outfit: candidates[0] || null
    };
}

function publicScoredOutfit(candidate) {
    const scores = sanitizeScores(candidate.scores);
    const profile = candidate.profile || inferOccasionProfile(candidate.occasion, candidate.customOccasion);
    const wishlistAdvice = candidate.wishlistAdvice || buildWishlistAdvice(profile, candidate.top, candidate.bottom, candidate.shoes);
    return {
        top: candidate.top || null,
        bottom: candidate.bottom || null,
        shoes: candidate.shoes || null,
        occasion: candidate.occasion,
        customOccasion: candidate.customOccasion,
        context: candidate.context || profile.context,
        wishlistAdvice,
        explanation: appendWishlistAdvice(candidate.explanation, wishlistAdvice),
        scores
    };
}

function publicPersonalization(profile) {
    return {
        active: Boolean(profile?.active),
        evidenceCount: Number(profile?.evidenceCount || 0),
        feedbackCount: Number(profile?.feedbackCount || 0),
        wearRatingCount: Number(profile?.wearRatingCount || 0),
        summary: profile?.summary || 'Chưa có đủ phản hồi trực tiếp để cá nhân hóa mạnh.',
        topPreferences: profile?.topPreferences || {},
        topAvoidances: profile?.topAvoidances || {}
    };
}

function replacementRoleLabel(target) {
    return {
        top: 'áo',
        bottom: 'quần/váy',
        shoes: 'giày'
    }[target] || 'món';
}

function isShoeItem(item) {
    return shoeCategories.includes(item?.category);
}

function getReplacementPredicate(target) {
    if (target === 'top') return isTopItem;
    if (target === 'bottom') return isBottomItem;
    if (target === 'shoes') return isShoeItem;
    return null;
}

function scoreSingleItemFit(item, occasion, customOccasion, profile, weather) {
    if (!item) return 100;
    return Math.round(
        scoreOccasion(item, occasion, customOccasion, profile) * 0.48 +
        scoreWeatherItem(item, weather) * 0.34 +
        scoreRecency(item) * 0.18
    );
}

function resolveReplacementTarget(target, parts, occasion, customOccasion, profile, weather) {
    if (['top', 'bottom', 'shoes'].includes(target)) return target;

    return ['top', 'bottom', 'shoes']
        .filter(role => Boolean(parts[role]))
        .map(role => ({
            role,
            score: scoreSingleItemFit(parts[role], occasion, customOccasion, profile, weather)
        }))
        .sort((a, b) => a.score - b.score)[0]?.role || 'top';
}

function buildReplacementCandidates({
    items,
    currentParts,
    target,
    occasion,
    customOccasion,
    weather,
    fengShuiContext,
    recentOutfits = [],
    personalization = null
}) {
    const profile = inferOccasionProfile(occasion, customOccasion);
    const predicate = getReplacementPredicate(target);
    if (!predicate) return [];

    const recentUsage = buildRecentUsage(recentOutfits);
    const currentId = itemId(currentParts[target]);
    const alternatives = items.filter(item => predicate(item) && itemId(item) !== currentId);
    const candidates = [];

    for (const replacement of alternatives) {
        const top = target === 'top' ? replacement : currentParts.top;
        const bottom = target === 'bottom' ? replacement : currentParts.bottom;
        const shoes = target === 'shoes' ? replacement : currentParts.shoes;

        if (!top || !bottom) continue;
        if (profile.context === 'sport' && (!isSportyTop(top, profile) || !isSportyBottom(bottom, profile))) continue;
        if (profile.context === 'beach' && (isOuterwear(top) || !isShortBottom(bottom))) continue;
        if (profile.context === 'formal' && isShortBottom(bottom)) continue;
        if (isPartyFormalSubtype(profile) && isShortBottom(bottom)) continue;

        const baseScores = buildScores(top, bottom, shoes, occasion, customOccasion, profile, weather, fengShuiContext);
        const minScore = profile.strict ? 58 : 45;
        if (baseScores.totalScore < minScore) continue;

        const personalizedScores = applyPersonalization(baseScores, [top, bottom, shoes], occasion, personalization);
        const scores = applyDiversity(personalizedScores, top, bottom, shoes, recentUsage);
        const explanation = [
            `Đã đổi ${replacementRoleLabel(target)} sang ${displayMeta(replacement.category)} ${displayMeta(replacement.style)} ${displayMeta(replacement.color_family)}.`,
            makeExplanation(scores, 'scoring', fengShuiContext, { top, bottom, shoes, weather, occasion, customOccasion, profile })
        ].join(' ');

        candidates.push({
            top,
            bottom,
            shoes,
            scores,
            profile,
            explanation,
            context: profile.context,
            customOccasion,
            occasion,
            replacement
        });
    }

    return candidates.sort((a, b) => b.scores.totalScore - a.scores.totalScore).slice(0, 8);
}

async function generateRecommendationPayload({
    userId,
    occasion = 'Hang ngay',
    customOccasion = '',
    weatherCity = 'Quy Nhon,VN',
    weatherLat,
    weatherLon,
    weatherOverride = null,
    useFengShui = false,
    fengShuiDate,
    fengShuiGoal = 'can_bang'
}) {
    const [user, items, recentOutfits, personalization] = await Promise.all([
        User.findById(userId),
        WardrobeItem.find({ userId }),
        Outfit.find({ userId })
            .sort({ createdAt: -1 })
            .limit(10)
            .select('items')
            .lean(),
        getPersonalizationProfile(userId)
    ]);

    if (items.length < 2) {
        const error = new Error('Bạn cần có ít nhất 2 món đồ trong tủ đồ để tạo gợi ý.');
        error.statusCode = 400;
        throw error;
    }

    const weather = weatherOverride || await fetchCurrentWeather({
        city: weatherCity,
        lat: weatherLat,
        lon: weatherLon
    });
    const fengShui = buildFengShuiContext({
        user,
        wearDate: fengShuiDate,
        goal: fengShuiGoal,
        enabled: Boolean(useFengShui)
    });
    const candidates = buildCandidates(items, occasion, customOccasion, weather, fengShui, recentOutfits, personalization);
    if (candidates.length === 0) {
        const error = new Error('Chưa có combo đủ hợp lý cho dịp này. Hãy cập nhật metadata hoặc thêm món phù hợp hơn.');
        error.statusCode = 400;
        throw error;
    }

    let result;
    try {
        result = await enhanceWithGroq({ user, occasion, customOccasion, weather, fengShuiContext: fengShui, candidates, personalization });
    } catch (error) {
        console.error('Groq enhance error:', error.message);
        result = { source: 'scoring', outfit: candidates[0] };
    }

    const normalized = normalizeRecommendationResult(result, candidates);
    if (!normalized.outfit?.top || !normalized.outfit?.bottom) {
        const error = new Error('Chưa tạo được outfit phù hợp. Hãy thêm ít nhất một áo và một quần phù hợp hơn vào tủ đồ.');
        error.statusCode = 400;
        throw error;
    }

    return {
        source: normalized.source,
        outfit: publicScoredOutfit(normalized.outfit),
        weather,
        candidates,
        fengShui,
        personalization: publicPersonalization(personalization)
    };
}

const generateRecommendation = async (req, res) => {
    try {
        const userId = req.user._id;
        const {
            occasion = 'Hang ngay',
            customOccasion = '',
            weatherCity = 'Quy Nhon,VN',
            weatherLat,
            weatherLon,
            useFengShui = false,
            fengShuiDate,
            fengShuiGoal = 'can_bang'
        } = req.body;

        const payload = await generateRecommendationPayload({
            userId,
            occasion,
            customOccasion,
            weatherCity,
            weatherLat,
            weatherLon,
            useFengShui,
            fengShuiDate,
            fengShuiGoal
        });

        res.json({ status: 'success', ...payload });
    } catch (error) {
        console.error('Recommendation Error:', error);
        res.status(error.statusCode || 500).json({
            error: error.statusCode ? error.message : 'Lỗi server khi tạo gợi ý',
            wishlistGoal: error.wishlistGoal,
            wishlistDetail: error.wishlistDetail,
            wishlistMode: error.wishlistGoal ? 'ai' : undefined
        });
    }
};

const replaceRecommendationItem = async (req, res) => {
    try {
        const userId = req.user._id;
        const {
            currentItemIds = {},
            target = 'similar',
            occasion = 'Hang ngay',
            customOccasion = '',
            weatherCity = 'Quy Nhon,VN',
            weatherLat,
            weatherLon,
            useFengShui = false,
            fengShuiDate,
            fengShuiGoal = 'can_bang'
        } = req.body;

        const currentIds = ['top', 'bottom', 'shoes']
            .map(role => currentItemIds[role])
            .filter(Boolean);

        if (!currentIds.length || !currentItemIds.top || !currentItemIds.bottom) {
            return res.status(400).json({ error: 'Thiếu outfit hiện tại để đổi món.' });
        }

        const [user, allItems, currentItems, recentOutfits, personalization] = await Promise.all([
            User.findById(userId),
            WardrobeItem.find({ userId }),
            WardrobeItem.find({ userId, _id: { $in: currentIds } }),
            Outfit.find({ userId }).sort({ createdAt: -1 }).limit(10).select('items').lean(),
            getPersonalizationProfile(userId)
        ]);

        const itemMap = new Map(currentItems.map(item => [itemId(item), item]));
        const currentParts = {
            top: itemMap.get(String(currentItemIds.top)),
            bottom: itemMap.get(String(currentItemIds.bottom)),
            shoes: currentItemIds.shoes ? itemMap.get(String(currentItemIds.shoes)) : null
        };

        if (!currentParts.top || !currentParts.bottom) {
            return res.status(400).json({ error: 'Outfit hiện tại không hợp lệ hoặc có món không thuộc tủ đồ của bạn.' });
        }

        const weather = await fetchCurrentWeather({
            city: weatherCity,
            lat: weatherLat,
            lon: weatherLon
        });
        const fengShui = buildFengShuiContext({
            user,
            wearDate: fengShuiDate,
            goal: fengShuiGoal,
            enabled: Boolean(useFengShui)
        });
        const profile = inferOccasionProfile(occasion, customOccasion);
        const resolvedTarget = resolveReplacementTarget(target, currentParts, occasion, customOccasion, profile, weather);
        const candidates = buildReplacementCandidates({
            items: allItems,
            currentParts,
            target: resolvedTarget,
            occasion,
            customOccasion,
            weather,
            fengShuiContext: fengShui,
            recentOutfits,
            personalization
        });

        if (!candidates.length) {
            return res.status(400).json({
                error: `Chưa có ${replacementRoleLabel(resolvedTarget)} khác đủ phù hợp để thay. Hãy thêm món đúng mùa, đúng dịp hoặc cập nhật metadata tủ đồ.`,
                wishlistGoal: wishlistGoalForProfile(profile),
                wishlistDetail: wishlistDetailForProfile(profile),
                wishlistMode: 'ai'
            });
        }

        const selected = candidates[0];
        await RecommendationFeedback.create({
            userId,
            itemIds: [currentParts[resolvedTarget]._id],
            occasion,
            feedbackType: 'replace',
            target: resolvedTarget
        });
        res.json({
            status: 'success',
            source: 'scoring',
            replacedTarget: resolvedTarget,
            message: `Đã đổi ${replacementRoleLabel(resolvedTarget)} phù hợp hơn.`,
            outfit: publicScoredOutfit(selected),
            weather,
            fengShui,
            personalization: publicPersonalization(await getPersonalizationProfile(userId))
        });
    } catch (error) {
        console.error('Replace recommendation item error:', error);
        res.status(error.statusCode || 500).json({
            error: error.statusCode ? error.message : 'Lỗi server khi đổi món trong outfit.',
            wishlistGoal: error.wishlistGoal,
            wishlistDetail: error.wishlistDetail,
            wishlistMode: error.wishlistGoal ? 'ai' : undefined
        });
    }
};

const recordRecommendationFeedback = async (req, res) => {
    try {
        const userId = req.user._id;
        const {
            itemIds = [],
            occasion = 'Hang ngay',
            feedbackType,
            reason = '',
            rating,
            target = ''
        } = req.body;
        const allowedTypes = ['like', 'dislike', 'rating'];
        const allowedReasons = ['', 'too_hot', 'wrong_occasion', 'not_my_style', 'color_not_preferred', 'other'];

        if (!allowedTypes.includes(feedbackType)) {
            return res.status(400).json({ error: 'Loại phản hồi không hợp lệ.' });
        }
        if (!Array.isArray(itemIds) || itemIds.length < 2) {
            return res.status(400).json({ error: 'Cần gửi ít nhất áo và quần của outfit để ghi nhận phản hồi.' });
        }
        if (!allowedReasons.includes(reason)) {
            return res.status(400).json({ error: 'Lý do phản hồi không hợp lệ.' });
        }
        if (feedbackType === 'rating' && (!Number.isInteger(Number(rating)) || Number(rating) < 1 || Number(rating) > 5)) {
            return res.status(400).json({ error: 'Điểm đánh giá phải từ 1 đến 5.' });
        }

        const items = await WardrobeItem.find({ _id: { $in: itemIds }, userId }).select('_id');
        if (items.length < 2) {
            return res.status(400).json({ error: 'Outfit phản hồi không thuộc tủ đồ của bạn.' });
        }

        await RecommendationFeedback.create({
            userId,
            itemIds: items.map(item => item._id),
            occasion: String(occasion || 'Hang ngay').slice(0, 120),
            feedbackType,
            reason,
            rating: feedbackType === 'rating' ? Number(rating) : undefined,
            target: ['', 'top', 'bottom', 'shoes', 'similar'].includes(target) ? target : ''
        });

        const personalization = await getPersonalizationProfile(userId);
        res.status(201).json({
            message: 'Đã ghi nhận phản hồi để điều chỉnh các gợi ý tiếp theo.',
            personalization: publicPersonalization(personalization)
        });
    } catch (error) {
        console.error('Recommendation feedback error:', error);
        res.status(500).json({ error: 'Không thể ghi nhận phản hồi lúc này.' });
    }
};

const saveRecommendation = async (req, res) => {
    try {
        const { itemIds, occasion, source = 'scoring', explanation, scores, isFavorite = true } = req.body;
        if (!Array.isArray(itemIds) || itemIds.length < 2) {
            return res.status(400).json({ error: 'Thiếu itemIds để lưu outfit' });
        }

        const items = await WardrobeItem.find({ _id: { $in: itemIds }, userId: req.user._id });
        if (items.length < 2) {
            return res.status(400).json({ error: 'Outfit không hợp lệ' });
        }

        const outfit = await Outfit.create({
            userId: req.user._id,
            items: itemIds,
            occasion,
            source,
            explanation,
            scores: sanitizeScores(scores),
            isFavorite
        });

        const populated = await Outfit.findById(outfit._id).populate('items');
        res.status(201).json({ message: 'Đã lưu outfit', outfit: publicOutfit(populated) });
    } catch (error) {
        console.error('Save outfit error:', error);
        res.status(500).json({ error: 'Lỗi server khi lưu outfit' });
    }
};

const getRecommendationHistory = async (req, res) => {
    try {
        const outfits = await Outfit.find({ userId: req.user._id })
            .populate('items')
            .sort({ createdAt: -1 })
            .limit(50);
        res.json({ outfits: outfits.map(publicOutfit) });
    } catch (error) {
        console.error('Outfit history error:', error);
        res.status(500).json({ error: 'Lỗi server khi tải lịch sử outfit' });
    }
};

const toggleHistoryFavorite = async (req, res) => {
    try {
        const outfit = await Outfit.findOne({ _id: req.params.id, userId: req.user._id });
        if (!outfit) return res.status(404).json({ error: 'Không tìm thấy outfit' });

        outfit.isFavorite = req.body.isFavorite !== undefined ? Boolean(req.body.isFavorite) : !outfit.isFavorite;
        await outfit.save();
        const populated = await Outfit.findById(outfit._id).populate('items');
        res.json({ outfit: publicOutfit(populated) });
    } catch (error) {
        console.error('Favorite outfit error:', error);
        res.status(500).json({ error: 'Lỗi server khi cập nhật yêu thích' });
    }
};

const markHistoryWorn = async (req, res) => {
    try {
        const outfit = await Outfit.findOne({ _id: req.params.id, userId: req.user._id }).populate('items');
        if (!outfit) return res.status(404).json({ error: 'Không tìm thấy outfit' });

        const wornDate = req.body.wornDate ? new Date(req.body.wornDate) : new Date();
        outfit.wornDate = wornDate;
        await outfit.save();

        await WardrobeItem.updateMany(
            { _id: { $in: outfit.items.map(item => item._id) }, userId: req.user._id },
            { $set: { last_worn_date: wornDate } }
        );

        await WearLog.create({
            userId: req.user._id,
            outfitId: String(outfit._id),
            itemIds: outfit.items.map(item => item._id),
            wornDate,
            occasion: outfit.occasion,
            notes: 'Đánh dấu từ lịch sử outfit'
        });

        const populated = await Outfit.findById(outfit._id).populate('items');
        res.json({ outfit: publicOutfit(populated) });
    } catch (error) {
        console.error('Mark worn outfit error:', error);
        res.status(500).json({ error: 'Lỗi server khi đánh dấu đã mặc' });
    }
};

const deleteHistoryItem = async (req, res) => {
    try {
        const outfit = await Outfit.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
        if (!outfit) return res.status(404).json({ error: 'Không tìm thấy outfit' });
        res.json({ message: 'Đã xoá outfit' });
    } catch (error) {
        console.error('Delete outfit error:', error);
        res.status(500).json({ error: 'Lỗi server khi xoá outfit' });
    }
};
const labelMapViV2 = {
    'Tops': 'Áo',
    'Bottoms': 'Quần',
    'Outerwear': 'Áo khoác',
    'Dresses': 'Váy',
    'Shoes': 'Giày',
    'Accessories': 'Phụ kiện',
    'Casual': 'Thường ngày',
    'Formal': 'Trang trọng',
    'Streetwear': 'Đường phố',
    'Minimalist': 'Tối giản',
    'Sporty': 'Thể thao',
    'Vintage': 'Cổ điển',
    'Hang ngay': 'Hằng ngày',
    'Cong so': 'Công sở',
    'Di choi': 'Đi chơi',
    'Hen ho': 'Hẹn hò',
    'Tiec tung': 'Tiệc tùng',
    'The thao': 'Thể thao',
    'Trung tinh': 'Trung tính',
    'Sang mau': 'Sáng màu',
    'Toi mau': 'Tối màu',
    'Pastel': 'Pastel',
    'Noi bat': 'Nổi bật',
    'Tron': 'Trơn',
    'Ke soc': 'Kẻ sọc',
    'Caro': 'Caro',
    'Cham bi': 'Chấm bi',
    'Hoa tiet': 'Họa tiết',
    'Bon mua': 'Bốn mùa',
    'Xuan': 'Xuân',
    'Ha': 'Hè',
    'Thu': 'Thu',
    'Dong': 'Đông',
    'Ngan': 'Ngắn',
    'Vua': 'Vừa',
    'Dai': 'Dài',
    'Regular': 'Vừa vặn',
    'Slim-fit': 'Ôm gọn',
    'Oversized': 'Rộng',
    'Relaxed': 'Rộng thoải mái'
};

function displayMeta(value) {
    return labelMapViV2[value] || value || 'chưa rõ';
}

function hasVietnameseMarks(text = '') {
    return /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(String(text));
}

function includesAnyText(text, keywords = []) {
    const normalized = normalizeText(text);
    return keywords.some(keyword => normalized.includes(normalizeText(keyword)));
}

function itemSearchText(item) {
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
        item.original_filename,
        ...(Array.isArray(item.tags) ? item.tags : [])
    ].filter(Boolean).join(' ');
}

function itemHasAny(item, keywords = []) {
    return includesAnyText(itemSearchText(item), keywords);
}

function inferOccasionProfile(occasion, customOccasion = '') {
    const raw = `${displayMeta(occasion || '')} ${occasion || ''} ${customOccasion || ''}`;
    const text = normalizeText(raw);
    const profile = {
        context: 'casual',
        label: customOccasion?.trim() || displayMeta(occasion || 'dịp đã chọn'),
        subtype: '',
        strict: false,
        warnings: [],
        expected: []
    };

    if (includesAnyText(text, ['da bong', 'bong da', 'futsal', 'football', 'soccer'])) {
        return { ...profile, context: 'sport', subtype: 'football', strict: true, expected: ['áo đá bóng hoặc áo thể thao thoát mồ hôi', 'quần short đá bóng hoặc quần thể thao co giãn', 'giày đá bóng/futsal đúng mặt sân', 'tránh áo khoác dày và sneaker thời trang'] };
    }
    if (includesAnyText(text, ['chay bo', 'marathon', 'running', 'jogging', 'dap xe', 'gym', 'tap gym', 'tap luyen'])) {
        return { ...profile, context: 'sport', subtype: 'running', strict: true, expected: ['áo thun/áo thể thao thoáng', 'quần short hoặc jogger nhẹ', 'form gọn dễ vận động'] };
    }
    if (occasion === 'The thao' || includesAnyText(text, ['the thao', 'sport', 'cau long', 'tennis', 'yoga', 'boi'])) {
        return { ...profile, context: 'sport', subtype: 'general_sport', strict: true, expected: ['đồ mát, nhẹ, dễ vận động', 'ưu tiên sporty/casual', 'không dùng đồ tiệc hoặc áo khoác dày'] };
    }
    if (includesAnyText(text, ['bien', 'di bien', 'beach', 'dao', 'resort', 'boi'])) {
        return { ...profile, context: 'beach', subtype: 'beach', strict: true, expected: ['quần short', 'áo thoáng mát', 'màu sáng hoặc pastel'] };
    }
    if (occasion === 'Cong so' || includesAnyText(text, ['cong so', 'di lam', 'hop', 'khach hang', 'gap doi tac', 'thuyet trinh', 'phong van', 'interview', 'office'])) {
        return { ...profile, context: 'formal', subtype: includesAnyText(text, ['phong van', 'interview']) ? 'interview' : 'office', strict: true, expected: ['màu trung tính', 'form gọn', 'tránh đồ quá nổi bật hoặc quần short'] };
    }
    if (includesAnyText(text, ['tiec cong ty', 'gala', 'event cong ty', 'company party', 'tiec cuoi', 'dam cuoi'])) {
        return { ...profile, context: 'party', subtype: 'formal_party', strict: true, expected: ['trang trọng vừa phải', 'màu hài hòa', 'tránh quần short thể thao'] };
    }
    if (occasion === 'Tiec tung' || includesAnyText(text, ['tiec', 'party', 'sinh nhat', 'di nhau', 'nhau', 'ban be'])) {
        return { ...profile, context: 'party', subtype: includesAnyText(text, ['nhau', 'ban be']) ? 'friends_party' : 'general_party', strict: false, expected: ['có điểm nhấn nhưng vẫn thoải mái', 'màu hài hòa', 'không quá xuề xòa'] };
    }
    if (occasion === 'Hen ho' || includesAnyText(text, ['hen ho', 'date', 'ca phe', 'an toi', 'xem phim'])) {
        return { ...profile, context: 'date', subtype: 'date', strict: false, expected: ['form gọn', 'màu hài hòa', 'sạch sẽ và có điểm nhấn nhẹ'] };
    }
    return profile;
}

function isTopItem(item) {
    return topCategories.includes(item.category);
}

function isBottomItem(item) {
    return bottomCategories.includes(item.category);
}

function isSportyItem(item) {
    return itemHasAny(item, [
        'sport', 'sporty', 'the thao', 'da bong', 'bong da', 'football', 'soccer', 'running', 'gym',
        'jogger', 'track', 'athletic', 'jersey', 'training', 'futsal', 'ao da banh', 'ao bong da',
        'mesh', 'polyester', 'dri-fit', 'dry fit'
    ]);
}

function isFootballShoe(item) {
    return Boolean(item && isShoeItem(item) && itemHasAny(item, [
        'da bong', 'bong da', 'football', 'soccer', 'futsal', 'san co', 'san nhan tao',
        'giay dinh', 'cleat', 'stud', 'tf', 'ic'
    ]));
}

function isFootballSpecializedTop(item) {
    return Boolean(item && isTopItem(item) && itemHasAny(item, [
        'da bong', 'bong da', 'football', 'soccer', 'futsal', 'jersey', 'ao da banh',
        'ao bong da', 'training', 'polyester', 'dri-fit', 'dry fit', 'mesh'
    ]));
}

function isFootballSpecializedBottom(item) {
    return Boolean(item && isBottomItem(item) && isShortBottom(item) && itemHasAny(item, [
        'da bong', 'bong da', 'football', 'soccer', 'futsal', 'sport', 'the thao',
        'training', 'athletic', 'polyester'
    ]));
}

function isFootballFallbackTop(item) {
    return Boolean(item && isTopItem(item) && !isOuterwear(item) && !isFormalStyle(item) && isBreathableTop(item));
}

function isFootballFallbackBottom(item) {
    return Boolean(item && isBottomItem(item) && isShortBottom(item) && !isFormalStyle(item));
}

function hasFootballKitGap(top, bottom, shoes) {
    return !isFootballSpecializedTop(top) || !isFootballSpecializedBottom(bottom) || !isFootballShoe(shoes);
}

function buildFootballMissingItems(top, bottom, shoes) {
    const missingItems = [];
    if (!isFootballSpecializedTop(top)) {
        missingItems.push('áo đá bóng hoặc áo thể thao thoát mồ hôi');
    }
    if (!isFootballSpecializedBottom(bottom)) {
        missingItems.push('quần short đá bóng hoặc quần thể thao co giãn');
    }
    if (!isFootballShoe(shoes)) {
        missingItems.push('giày đá bóng/futsal đúng mặt sân');
    }
    return missingItems;
}

function isSportyTop(item, profile = {}) {
    if (!item || !isTopItem(item) || isOuterwear(item)) return false;
    if (profile.subtype === 'football') return isFootballSpecializedTop(item) || isFootballFallbackTop(item);
    if (profile.subtype === 'running') return isSportyItem(item);
    if (isSportyItem(item)) return true;
    return isBreathableTop(item) && !isFormalStyle(item);
}

function isSportyBottom(item, profile) {
    if (!item || !isBottomItem(item)) return false;
    if (profile.subtype === 'football') {
        return isFootballSpecializedBottom(item) || isFootballFallbackBottom(item);
    }
    if (profile.subtype === 'running') {
        return itemHasAny(item, ['jogger', 'track', 'running', 'sport', 'the thao', 'short', 'training', 'athletic']);
    }
    return isShortBottom(item) || isSportyItem(item) || item.fit === 'Relaxed';
}

function isPartyFormalSubtype(profile) {
    return profile.context === 'party' && profile.subtype === 'formal_party';
}

function evaluateRuleEngine(top, bottom, shoes, profile, weather) {
    const items = [top, bottom, shoes].filter(Boolean);
    const temp = Number(weather?.feelsLike ?? weather?.temp);
    const hot = Number.isFinite(temp) && temp >= 30;
    const rainy = ['rain', 'drizzle', 'thunderstorm'].includes(String(weather?.main || '').toLowerCase()) || includesAnyText(weather?.description || '', ['mua']);
    let penalty = 0;
    let boost = 0;
    const notes = [];
    const blockers = [];

    if (hot && items.some(isHeavyOuterwear)) {
        penalty += 38;
        notes.push('Trời nóng nên hạn chế áo khoác dày hoặc chất liệu giữ nhiệt.');
    }

    if (profile.context === 'sport') {
        if (!isSportyTop(top, profile)) {
            penalty += 42;
            blockers.push(profile.subtype === 'football'
                ? 'Đá bóng cần áo thể thao/áo đá banh thật sự, chất liệu thoát mồ hôi; áo thun thường chưa đủ phù hợp.'
                : 'Thiếu áo thể thao hoặc áo thun thoáng cho hoạt động thể thao.');
        }
        if (!isSportyBottom(bottom, profile)) {
            penalty += 42;
            blockers.push(profile.subtype === 'football'
                ? 'Đá bóng cần quần short thể thao hoặc quần đá bóng co giãn, không phải quần short thường ngày.'
                : 'Thiếu quần short/quần thể thao phù hợp để vận động.');
        }
        if (profile.subtype === 'football' && hasFootballKitGap(top, bottom, shoes)) {
            penalty += 18;
            notes.push('Set hiện tại đủ ngắn gọn, thoáng và có thể vận động nhẹ, nhưng chưa phải bộ đá bóng chuyên dụng.');
            blockers.push('Để đá bóng tốt hơn, nên bổ sung áo đá bóng/áo thoát mồ hôi, quần short thể thao và giày đá bóng hoặc giày futsal phù hợp mặt sân.');
        }
        if (isOuterwear(top) || isFormalStyle(top) || isFormalStyle(bottom)) {
            penalty += 34;
            notes.push('Đồ công sở, đồ tiệc hoặc áo khoác dày không phù hợp cho thể thao.');
        }
        if (isSportyTop(top, profile) && isSportyBottom(bottom, profile)) {
            boost += 20;
            notes.push('Cả phần trên và phần dưới đều đủ nhẹ, thoáng và hợp vận động.');
        }
    }

    if (profile.context === 'beach') {
        if (!isShortBottom(bottom)) {
            penalty += 36;
            blockers.push('Đi biển nên ưu tiên quần short hoặc đồ ngắn thoáng mát.');
        }
        if (isOuterwear(top) || isHeavyOuterwear(top)) {
            penalty += 35;
            blockers.push('Áo khoác không hợp bối cảnh đi biển nóng ẩm.');
        }
        if (isShortBottom(bottom) && isBreathableTop(top)) {
            boost += 18;
            notes.push('Quần ngắn và áo thoáng phù hợp đi biển.');
        }
    }

    if (profile.context === 'formal') {
        if (isShortBottom(bottom)) {
            penalty += 38;
            blockers.push('Công sở/phỏng vấn không nên dùng quần short.');
        }
        if (top.color_family === 'Noi bat' || bottom.color_family === 'Noi bat') {
            penalty += 16;
            notes.push('Dịp công sở nên tiết chế màu quá nổi bật.');
        }
        if (isFormalStyle(top) || isFormalStyle(bottom) || top.color_family === 'Trung tinh') {
            boost += 14;
            notes.push('Màu và phong cách đủ lịch sự cho bối cảnh trang trọng.');
        }
    }

    if (isPartyFormalSubtype(profile)) {
        if (isShortBottom(bottom)) {
            penalty += 32;
            blockers.push('Tiệc công ty/tiệc cưới nên tránh quần short.');
        }
        if (top.color_family === 'Noi bat' && bottom.color_family === 'Noi bat') {
            penalty += 12;
            notes.push('Hai món đều quá nổi bật dễ làm outfit kém tinh tế.');
        }
        boost += isFormalStyle(top) || isFormalStyle(bottom) ? 12 : 0;
    } else if (profile.context === 'party') {
        if (isShortBottom(bottom) && profile.subtype !== 'friends_party') penalty += 12;
        if (top.color_family === 'Noi bat' || bottom.color_family === 'Noi bat') boost += 8;
    }

    if (rainy && shoes && isBrightShoe(shoes)) {
        penalty += 20;
        notes.push('Trời mưa nên tránh giày sáng màu vì dễ bẩn.');
    }

    return { penalty, boost, notes, blockers };
}

function styleCompatibilityPenalty(top, bottom, shoes, profile) {
    let penalty = 0;
    if (!top || !bottom) return 30;
    if (top.style && bottom.style && top.style !== bottom.style) penalty += 6;
    if (top.color_family === 'Noi bat' && bottom.color_family === 'Noi bat') penalty += 12;
    if (profile.context === 'sport' && (!isSportyTop(top, profile) || !isSportyBottom(bottom, profile))) penalty += 35;
    if (profile.subtype === 'football' && hasFootballKitGap(top, bottom, shoes)) penalty += 18;
    if ((profile.context === 'formal' || isPartyFormalSubtype(profile)) && isShortBottom(bottom)) penalty += 28;
    if (shoes && profile.context === 'sport' && !isSportyItem(shoes)) penalty += 8;
    return penalty;
}

function scoreOccasion(item, requestedOccasion, customOccasion, profile = inferOccasionProfile(requestedOccasion, customOccasion)) {
    if (!item) return 0;
    if (profile.context === 'sport') {
        if (profile.subtype === 'football') {
            if (isTopItem(item)) return isFootballSpecializedTop(item) ? 96 : isFootballFallbackTop(item) ? 72 : 18;
            if (isBottomItem(item)) return isFootballSpecializedBottom(item) ? 96 : isFootballFallbackBottom(item) ? 76 : 18;
            if (isShoeItem(item)) return isFootballShoe(item) ? 96 : 30;
            return 35;
        }
        if (isTopItem(item)) return isSportyTop(item, profile) ? 96 : 22;
        if (isBottomItem(item)) return isSportyBottom(item, profile) ? 96 : 18;
        return isSportyItem(item) ? 82 : 45;
    }
    if (profile.context === 'beach') {
        if (isOuterwear(item)) return 10;
        if (isBottomItem(item)) return isShortBottom(item) ? 96 : 35;
        if (isTopItem(item)) return isBreathableTop(item) ? 92 : 55;
    }
    if (profile.context === 'formal') {
        if (isBottomItem(item) && isShortBottom(item)) return 12;
        if (item.occasion === 'Cong so' || isFormalStyle(item)) return 96;
        if (item.color_family === 'Trung tinh') return 80;
        if (item.color_family === 'Noi bat') return 42;
    }
    if (isPartyFormalSubtype(profile)) {
        if (isBottomItem(item) && isShortBottom(item)) return 25;
        if (isFormalStyle(item) || item.color_family === 'Trung tinh') return 88;
    }
    if (item.occasion === requestedOccasion) return 100;
    if (item.occasion === 'Hang ngay') return 72;
    if (profile.context === 'party' && item.color_family === 'Noi bat') return 82;
    if (profile.context === 'date' && (item.color_family === 'Trung tinh' || item.color_family === 'Pastel')) return 84;
    return 58;
}

function buildScores(top, bottom, shoes, occasion, customOccasion, context, weather, fengShuiContext) {
    const profile = typeof context === 'object' ? context : inferOccasionProfile(occasion, customOccasion);
    const outfitItems = [top, bottom, shoes].filter(Boolean);
    const colorScore = safeScore(outfitItems.length >= 2 ? calculateColorHarmonyScore(outfitItems.map(item => primaryColor(item))) : 70, 70);
    const occasionScore = safeScore(
        outfitItems.length ? outfitItems.reduce((sum, item) => sum + scoreOccasion(item, occasion, customOccasion, profile), 0) / outfitItems.length : 70,
        70
    );
    const weatherScore = safeScore(
        outfitItems.length ? outfitItems.reduce((sum, item) => sum + scoreWeatherItem(item, weather), 0) / outfitItems.length : 75,
        75
    );
    const recencyScore = safeScore(scoreRecency(outfitItems), 90);
    const ruleResult = evaluateRuleEngine(top, bottom, shoes, profile, weather);
    const ruleBoost = Number.isFinite(Number(ruleResult.boost)) ? Number(ruleResult.boost) : 0;
    const rulePenalty = Number.isFinite(Number(ruleResult.penalty)) ? Number(ruleResult.penalty) : 0;
    const compatibilityPenalty = Number(styleCompatibilityPenalty(top, bottom, shoes, profile));
    const penalty = (Number.isFinite(compatibilityPenalty) ? compatibilityPenalty : 0) + rulePenalty;
    const rawFengShuiScore = fengShuiContext?.enabled ? scoreFengShuiOutfit(top, bottom, shoes, fengShuiContext) : null;
    const fengShuiScore = fengShuiContext?.enabled ? safeScore(rawFengShuiScore, 75) : null;
    const base = fengShuiContext?.enabled
        ? colorScore * 0.2 + occasionScore * 0.36 + weatherScore * 0.22 + recencyScore * 0.1 + fengShuiScore * 0.12
        : colorScore * 0.22 + occasionScore * 0.42 + weatherScore * 0.24 + recencyScore * 0.12;
    const rawTotalScore = safeScore(base + ruleBoost - penalty, Math.round((colorScore + occasionScore + weatherScore + recencyScore) / 4));
    const totalScore = profile.subtype === 'football' && hasFootballKitGap(top, bottom, shoes)
        ? Math.min(rawTotalScore, 82)
        : rawTotalScore;
    return { colorScore, occasionScore, weatherScore, recencyScore, fengShuiScore, totalScore, penalty, rules: ruleResult };
}

function buildNoCandidateMessage(profile) {
    if (profile.context === 'sport' && profile.subtype === 'football') {
        return 'Tủ đồ hiện chưa có set đủ đúng để đi đá bóng. Bạn nên bổ sung áo đá banh hoặc áo thể thao thoát mồ hôi, quần short thể thao/quần đá bóng và giày đá bóng hoặc giày futsal phù hợp mặt sân.';
    }
    if (profile.context === 'sport') {
        return `Tủ đồ hiện chưa có outfit đủ phù hợp cho ${profile.label}. Hãy bổ sung áo thể thao/áo thun thoáng và quần short hoặc quần thể thao để gợi ý chuẩn hơn.`;
    }
    if (profile.context === 'beach') {
        return 'Tủ đồ hiện chưa có set đi biển hợp lý. Nên có áo thoáng mát và quần short trước khi tạo gợi ý.';
    }
    if (profile.context === 'formal') {
        return 'Tủ đồ hiện thiếu set đủ lịch sự cho công sở/phỏng vấn. Nên bổ sung áo sơ mi/polo trung tính và quần dài gọn gàng.';
    }
    if (isPartyFormalSubtype(profile)) {
        return 'Tủ đồ hiện chưa có outfit đủ trang trọng cho tiệc công ty hoặc tiệc cưới. Nên tránh quần short và bổ sung món lịch sự hơn.';
    }
    return 'Tủ đồ hiện chưa đủ món phù hợp cho dịp này. Hãy thêm vài món đúng phong cách hoặc đổi ngữ cảnh cụ thể hơn.';
}

function buildWishlistAdvice(profile, top, bottom, shoes) {
    if (profile.subtype !== 'football' || !hasFootballKitGap(top, bottom, shoes)) return null;
    const missingItems = buildFootballMissingItems(top, bottom, shoes);
    const missingText = missingItems.join(', ');
    return {
        goal: 'sport',
        detail: 'football',
        mode: 'ai',
        title: 'Phương án tạm, nên nâng cấp đồ đá bóng',
        message: `Outfit này ưu tiên đồ ngắn, thoáng và dễ vận động vì tủ đồ hiện tại chưa có đủ đồ chuyên cho đá bóng. Để đá bóng tốt và an toàn hơn, bạn nên chuẩn bị thêm ${missingText}. Có thể mở trang Cần mua để xem gợi ý cụ thể hơn.`,
        missingItems
    };
}

function appendWishlistAdvice(explanation, advice) {
    const text = String(explanation || '').trim();
    if (!advice?.message) return text;
    if (text.includes(advice.message)) return text;
    return `${text} ${advice.message}`.trim();
}

function buildFengShuiExplanation(score, context) {
    const colors = context?.recommendedColors?.slice(0, 3).join(', ') || 'màu hợp mệnh';
    const safeScoreValue = scoreLabelForText(score);
    if (score >= 90) {
        return `Phong thủy ưu tiên ${colors}; outfit có màu/tông khá khớp nên đạt ${safeScoreValue}/100 ở tiêu chí này.`;
    }
    if (score >= 75) {
        return `Phong thủy ưu tiên ${colors}; tủ đồ chưa có nhiều món khớp trực tiếp nên hệ thống dùng tông trung tính/dễ phối làm phương án cân bằng, đạt ${safeScoreValue}/100.`;
    }
    return `Phong thủy ưu tiên ${colors}; outfit hiện chưa khớp màu hợp mệnh rõ ràng vì tủ đồ còn thiếu món phù hợp, nên điểm phong thủy chỉ đạt ${safeScoreValue}/100.`;
}

function scoreLabelForText(value) {
    const score = Number(value);
    return Number.isFinite(score) ? Math.round(score) : 75;
}

function makeExplanation(scores, source, fengShuiContext, details = {}) {
    const safeScores = sanitizeScores(scores);
    const profile = details.profile || inferOccasionProfile(details.occasion, details.customOccasion);
    const topText = details.top ? `${displayMeta(details.top.category)} ${displayMeta(details.top.style)} ${displayMeta(details.top.color_family)}` : 'món phần trên';
    const bottomText = details.bottom ? `${displayMeta(details.bottom.category)} ${displayMeta(details.bottom.style)} ${displayMeta(details.bottom.color_family)}` : 'món phần dưới';
    const tempText = details.weather?.temp ? `${Math.round(details.weather.temp)}°C` : 'thời tiết hiện tại';
    const weatherText = details.weather?.displayDescription || details.weather?.description || details.weather?.main || '';
    const notes = safeScores.rules?.notes || [];
    const blockers = safeScores.rules?.blockers || [];

    const parts = [
        `Outfit này được chọn cho ${profile.label} vì ${topText} phối cùng ${bottomText}, tổng điểm ${safeScores.totalScore}/100.`
    ];
    if (profile.expected?.length) {
        parts.push(`Rule chính: ${profile.expected.join(', ')}.`);
    }
    if (details.weather) {
        parts.push(`Thời tiết đang là ${tempText}${weatherText ? `, ${weatherText}` : ''}, nên hệ thống ưu tiên món thoáng, dễ vận động và không quá ấm.`);
    }
    if (notes.length) parts.push(notes.slice(0, 2).join(' '));
    if (safeScores.personalizationNotes?.length) parts.push(safeScores.personalizationNotes.join(' '));
    if (blockers.length && safeScores.totalScore < 70) parts.push(`Điểm trừ: ${blockers[0]}`);
    const advice = buildWishlistAdvice(profile, details.top, details.bottom, details.shoes);
    if (advice) parts.push(advice.message);
    if (fengShuiContext?.enabled) {
        parts.push(buildFengShuiExplanation(safeScores.fengShuiScore, fengShuiContext));
    }
    return parts.join(' ');
}

function buildCandidates(items, occasion, customOccasion, weather, fengShuiContext, recentOutfits = [], personalization = null) {
    const profile = inferOccasionProfile(occasion, customOccasion);
    const recentUsage = buildRecentUsage(recentOutfits);
    const tops = items.filter(item => topCategories.includes(item.category));
    const bottoms = items.filter(item => bottomCategories.includes(item.category));
    const shoes = items.filter(item => shoeCategories.includes(item.category));
    const candidates = [];

    for (const top of tops) {
        for (const bottom of bottoms) {
            if (profile.context === 'sport' && (!isSportyTop(top, profile) || !isSportyBottom(bottom, profile))) continue;
            if (profile.context === 'beach' && (isOuterwear(top) || !isShortBottom(bottom))) continue;
            if (profile.context === 'formal' && isShortBottom(bottom)) continue;
            if (isPartyFormalSubtype(profile) && isShortBottom(bottom)) continue;

            const shoeOptions = shoes.length ? [null, ...shoes.slice(0, 6)] : [null];
            for (const shoe of shoeOptions) {
                const baseScores = buildScores(top, bottom, shoe, occasion, customOccasion, profile, weather, fengShuiContext);
                const minScore = profile.strict ? 58 : 45;
                if (baseScores.totalScore < minScore) continue;
                const personalizedScores = applyPersonalization(baseScores, [top, bottom, shoe], occasion, personalization);
                const scores = applyDiversity(personalizedScores, top, bottom, shoe, recentUsage);
                const wishlistAdvice = buildWishlistAdvice(profile, top, bottom, shoe);
                candidates.push({
                    top,
                    bottom,
                    shoes: shoe,
                    scores,
                    profile,
                    explanation: makeExplanation(scores, 'scoring', fengShuiContext, { top, bottom, shoes: shoe, weather, occasion, customOccasion, profile }),
                    context: profile.context,
                    wishlistAdvice,
                    customOccasion,
                    occasion
                });
            }
        }
    }

    if (candidates.length === 0) {
        const error = new Error(buildNoCandidateMessage(profile));
        error.statusCode = 400;
        error.wishlistGoal = wishlistGoalForProfile(profile);
        error.wishlistDetail = wishlistDetailForProfile(profile);
        throw error;
    }

    return candidates
        .sort((a, b) => b.scores.totalScore - a.scores.totalScore)
        .slice(0, 8);
}

async function enhanceWithGroq({ user, occasion, customOccasion, weather, fengShuiContext, candidates, personalization }) {
    const keys = getGroqApiKeys();
    if (!keys.length || !candidates.length) return { source: 'scoring', outfit: candidates[0] };
    const profile = inferOccasionProfile(occasion, customOccasion);
    const candidatePayload = candidates.map((candidate, index) => ({
        index,
        total: candidate.scores.totalScore,
        rules: candidate.scores.rules?.notes || [],
        blockers: candidate.scores.rules?.blockers || [],
        top: {
            id: itemId(candidate.top),
            category: displayMeta(candidate.top.category),
            style: displayMeta(candidate.top.style),
            color: displayMeta(candidate.top.color_family),
            material: candidate.top.material || '',
            description: candidate.top.description || candidate.top.ai_description || ''
        },
        bottom: {
            id: itemId(candidate.bottom),
            category: displayMeta(candidate.bottom.category),
            style: displayMeta(candidate.bottom.style),
            color: displayMeta(candidate.bottom.color_family),
            length: displayMeta(candidate.bottom.length),
            material: candidate.bottom.material || '',
            description: candidate.bottom.description || candidate.bottom.ai_description || ''
        },
        shoes: candidate.shoes ? {
            id: itemId(candidate.shoes),
            category: displayMeta(candidate.shoes.category),
            color: displayMeta(candidate.shoes.color_family)
        } : null
    }));

    const prompt = `
Bạn là stylist cá nhân. Chỉ chọn 1 ứng viên từ danh sách đã được rule engine lọc.
Trả về JSON: {"index": number, "explanation": "tiếng Việt có dấu, 3-5 câu, nói rõ vì sao hợp dịp, thời tiết và rule"}

Ngữ cảnh chính: ${displayMeta(occasion || '')}
Chi tiết người dùng nhập/chọn: ${customOccasion || 'không có'}
Loại ngữ cảnh đã suy luận: ${profile.context}/${profile.subtype || 'general'}
Yêu cầu bắt buộc: ${profile.expected.join('; ') || 'phối đồ gọn, hợp hoàn cảnh'}
Thời tiết: ${weather ? `${Math.round(weather.temp)}°C, ${weather.displayDescription || weather.description || weather.main}` : 'không có dữ liệu'}
Hồ sơ: sinh năm ${user.birthYear || 'chưa rõ'}, giới tính ${displayMeta(user.gender || '')}, phong cách thích ${Array.isArray(user.favoriteStyles) ? user.favoriteStyles.map(displayMeta).join(', ') : 'chưa rõ'}
Phản hồi cá nhân đã tổng hợp: ${personalization?.summary || 'chưa có dữ liệu phản hồi'}
Phong thủy: ${fengShuiContext?.enabled ? `mệnh ${fengShuiContext.birthYearCanChi?.element}, ưu tiên màu ${fengShuiContext.recommendedColors?.join(', ')}` : 'không bật'}

Luật quan trọng:
- Nếu là thể thao/đá bóng/chạy bộ/gym: không chọn áo khoác dày, không chọn đồ tiệc/công sở, phải ưu tiên áo thoáng và quần short/quần thể thao.
- Nếu là đá bóng: chỉ hợp khi có áo đá bóng/áo thể thao thoát mồ hôi, quần short đá bóng/thể thao và giày đá bóng hoặc giày futsal đúng mặt sân.
- Nếu là tiệc công ty/tiệc cưới: tránh quần short và đồ quá xuề xòa.
- Nếu là đi biển: ưu tiên quần short, áo thoáng, tránh áo khoác.
- Nếu không có ứng viên thật sự phù hợp, vẫn chọn ứng viên điểm cao nhất nhưng giải thích rõ giới hạn của tủ đồ.

Ứng viên:
${JSON.stringify(candidatePayload, null, 2)}
`;

    try {
        const response = await withGroqRotation(async (groq) => groq.chat.completions.create({
            model: process.env.GROQ_TEXT_MODEL || 'qwen/qwen3.8-27b',
            messages: [
                { role: 'system', content: 'Bạn là stylist thời trang, trả lời JSON hợp lệ, tiếng Việt có dấu, không bịa món ngoài danh sách.' },
                { role: 'user', content: prompt }
            ],
            temperature: 0.25,
            response_format: { type: 'json_object' }
        }));
        const parsed = JSON.parse(response.choices?.[0]?.message?.content || '{}');
        const selected = candidates[Number.isInteger(parsed.index) ? parsed.index : 0] || candidates[0];
        const wishlistAdvice = selected.wishlistAdvice || buildWishlistAdvice(profile, selected.top, selected.bottom, selected.shoes);
        const baseExplanation = typeof parsed.explanation === 'string'
            && hasVietnameseMarks(parsed.explanation)
            && !hasMojibakeText(parsed.explanation)
            && !hasInvalidScoreText(parsed.explanation)
            ? parsed.explanation.trim()
            : makeExplanation(selected.scores, 'groq', fengShuiContext, { top: selected.top, bottom: selected.bottom, shoes: selected.shoes, weather, occasion, customOccasion, profile });
        const explanation = appendWishlistAdvice(baseExplanation, wishlistAdvice);
        return {
            source: 'groq',
            outfit: { ...selected, wishlistAdvice, explanation }
        };
    } catch (error) {
        console.error('Groq outfit explanation error:', error.message);
        return { source: 'scoring', outfit: candidates[0] };
    }
}

module.exports = {
    generateRecommendation,
    replaceRecommendationItem,
    recordRecommendationFeedback,
    generateRecommendationPayload,
    saveRecommendation,
    getRecommendationHistory,
    toggleHistoryFavorite,
    markHistoryWorn,
    deleteHistoryItem
};

