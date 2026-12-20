const RecommendationFeedback = require('../models/RecommendationFeedback');
const WearLog = require('../models/WearLog');
const WardrobeItem = require('../models/WardrobeItem');
const StyleProfile = require('../models/StyleProfile');

const ATTRIBUTE_FIELDS = ['style', 'color_family', 'fit', 'category', 'season', 'occasion'];
const FIELD_WEIGHTS = {
    style: 3.2,
    color_family: 2.4,
    fit: 1.5,
    category: 1.1,
    season: 0.7,
    occasion: 1.5
};

function clamp(value, minimum, maximum) {
    return Math.min(maximum, Math.max(minimum, value));
}

function itemId(item) {
    return item?._id?.toString?.() || String(item?._id || '');
}

function createAffinityProfile() {
    return {
        evidenceCount: 0,
        feedbackCount: 0,
        wearRatingCount: 0,
        confidence: 0,
        affinities: Object.fromEntries(ATTRIBUTE_FIELDS.map(field => [field, {}])),
        itemAffinities: {},
        reasonCounts: {},
        topPreferences: {},
        topAvoidances: {},
        summary: 'Chưa có đủ phản hồi trực tiếp để cá nhân hóa mạnh.',
        active: false
    };
}

function addValue(target, key, value) {
    if (!key || !Number.isFinite(value) || value === 0) return;
    target[key] = Number(target[key] || 0) + value;
}

function addItemSignal(profile, item, value, occasion = '') {
    if (!item || !Number.isFinite(value) || value === 0) return;
    addValue(profile.itemAffinities, itemId(item), value);
    ATTRIBUTE_FIELDS.forEach(field => {
        const fieldValue = field === 'occasion' ? occasion : item[field];
        if (fieldValue) addValue(profile.affinities[field], String(fieldValue), value);
    });
}

function feedbackWeight(feedback) {
    if (feedback.feedbackType === 'like') return 3.2;
    if (feedback.feedbackType === 'dislike') return -3.2;
    if (feedback.feedbackType === 'replace') return -1.4;
    if (feedback.feedbackType === 'rating') return (Number(feedback.rating) - 3) * 1.65;
    return 0;
}

function strongestEntries(values = {}, direction = 'positive', limit = 2) {
    return Object.entries(values)
        .filter(([, value]) => direction === 'positive' ? value > 0 : value < 0)
        .sort((a, b) => direction === 'positive' ? b[1] - a[1] : a[1] - b[1])
        .slice(0, limit)
        .map(([value]) => value);
}

function buildSummary(profile) {
    const preferredStyles = strongestEntries(profile.affinities.style);
    const preferredColors = strongestEntries(profile.affinities.color_family);
    const avoidedStyles = strongestEntries(profile.affinities.style, 'negative', 1);
    const phrases = [];

    if (preferredStyles.length) phrases.push(`ưu tiên phong cách ${preferredStyles.join(', ')}`);
    if (preferredColors.length) phrases.push(`thiên về màu ${preferredColors.join(', ')}`);
    if (avoidedStyles.length) phrases.push(`hạn chế phong cách ${avoidedStyles.join(', ')}`);

    return phrases.length
        ? `Đang học từ ${profile.evidenceCount} phản hồi: ${phrases.join('; ')}.`
        : `Đang có ${profile.evidenceCount} phản hồi nhưng chưa thấy xu hướng đủ rõ.`;
}

async function getPersonalizationProfile(userId) {
    const profile = createAffinityProfile();
    const [feedbacks, wearLogs, favoriteItems, styleProfile] = await Promise.all([
        RecommendationFeedback.find({ userId }).sort({ createdAt: -1 }).limit(160).populate('itemIds').lean(),
        WearLog.find({ userId, rating: { $exists: true, $ne: null } }).sort({ wornDate: -1, createdAt: -1 }).limit(160).populate('itemIds').lean(),
        WardrobeItem.find({ userId, isFavorite: true }).select('_id style color_family fit category season occasion').lean(),
        StyleProfile.findOne({ userId }).lean()
    ]);

    feedbacks.forEach(feedback => {
        const weight = feedbackWeight(feedback);
        if (weight !== 0) {
            profile.evidenceCount += 1;
            profile.feedbackCount += 1;
            (feedback.itemIds || []).forEach(item => addItemSignal(profile, item, weight, feedback.occasion));
        }
        if (feedback.reason) addValue(profile.reasonCounts, feedback.reason, 1);
    });

    wearLogs.forEach(log => {
        const weight = (Number(log.rating) - 3) * 0.85;
        if (weight === 0) return;
        profile.evidenceCount += 1;
        profile.wearRatingCount += 1;
        (log.itemIds || []).forEach(item => addItemSignal(profile, item, weight, log.occasion));
    });

    favoriteItems.forEach(item => addItemSignal(profile, item, 0.55, item.occasion));
    (styleProfile?.preferredStyles || []).forEach(value => addValue(profile.affinities.style, value, 1.1));
    (styleProfile?.avoidStyles || []).forEach(value => addValue(profile.affinities.style, value, -1.1));
    (styleProfile?.preferredColors || []).forEach(value => addValue(profile.affinities.color_family, value, 0.9));
    (styleProfile?.avoidColors || []).forEach(value => addValue(profile.affinities.color_family, value, -0.9));
    (styleProfile?.preferredFits || []).forEach(value => addValue(profile.affinities.fit, value, 0.8));

    profile.confidence = profile.evidenceCount ? Math.min(1, 0.25 + profile.evidenceCount / 8) : 0;
    profile.active = profile.evidenceCount >= 2;
    ATTRIBUTE_FIELDS.forEach(field => {
        profile.topPreferences[field] = strongestEntries(profile.affinities[field]);
        profile.topAvoidances[field] = strongestEntries(profile.affinities[field], 'negative');
    });
    profile.summary = profile.evidenceCount ? buildSummary(profile) : profile.summary;
    return profile;
}

function affinityValue(values = {}, key) {
    if (!key) return 0;
    return Math.tanh(Number(values[key] || 0) / 4);
}

function applyPersonalization(scores = {}, items = [], occasion = '', profile = null) {
    if (!profile?.evidenceCount) {
        return { ...scores, personalizationAdjustment: 0, personalizationNotes: [] };
    }

    const usableItems = items.filter(Boolean);
    if (!usableItems.length) {
        return { ...scores, personalizationAdjustment: 0, personalizationNotes: [] };
    }

    const itemScores = usableItems.map(item => {
        const itemAffinity = affinityValue(profile.itemAffinities, itemId(item)) * 4.8;
        const attributeAffinity = ATTRIBUTE_FIELDS
            .filter(field => field !== 'occasion')
            .reduce((sum, field) => sum + affinityValue(profile.affinities[field], item[field]) * FIELD_WEIGHTS[field], 0);
        return itemAffinity + attributeAffinity;
    });
    const occasionAffinity = affinityValue(profile.affinities.occasion, occasion) * FIELD_WEIGHTS.occasion;
    const rawAdjustment = itemScores.reduce((sum, value) => sum + value, 0) / itemScores.length + occasionAffinity;
    const personalizationAdjustment = Math.round(clamp(rawAdjustment * profile.confidence, -18, 18));
    const notes = [];
    const preferredStyle = profile.topPreferences?.style?.[0];
    const avoidedStyle = profile.topAvoidances?.style?.[0];

    if (personalizationAdjustment >= 2 && preferredStyle) {
        notes.push(`Phản hồi trước đây cho thấy bạn thường hợp với phong cách ${preferredStyle}.`);
    }
    if (personalizationAdjustment <= -2 && avoidedStyle) {
        notes.push(`Hệ thống giảm điểm vì phong cách ${avoidedStyle} từng nhận phản hồi không phù hợp.`);
    }

    return {
        ...scores,
        personalizationAdjustment,
        personalizationNotes: notes,
        totalScore: clamp(Number(scores.totalScore || 0) + personalizationAdjustment, 0, 100)
    };
}

module.exports = {
    getPersonalizationProfile,
    applyPersonalization
};
