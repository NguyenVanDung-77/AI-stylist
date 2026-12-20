const OutfitPlan = require('../models/OutfitPlan');
const { fetchForecastWeather } = require('../services/weatherClient');
const { generateRecommendationPayload } = require('./recommendation.controller');

const ONE_HOUR = 60 * 60 * 1000;

function publicItem(item) {
    if (!item) return null;
    return {
        _id: item._id,
        originalName: item.originalName,
        image_url: item.image_url,
        category: item.category,
        style: item.style,
        occasion: item.occasion,
        color_family: item.color_family,
        material: item.material,
        season: item.season,
        length: item.length,
        warmth_level: item.warmth_level,
        hex_colors: item.hex_colors || []
    };
}

function snapshotOutfit(outfit, source) {
    if (!outfit) return null;
    return {
        top: publicItem(outfit.top),
        bottom: publicItem(outfit.bottom),
        shoes: publicItem(outfit.shoes),
        explanation: outfit.explanation,
        scores: outfit.scores,
        itemIds: [outfit.top, outfit.bottom, outfit.shoes].filter(Boolean).map(item => item._id),
        source
    };
}

function requireOutfitSnapshot(payload) {
    const snapshot = snapshotOutfit(payload?.outfit, payload?.source);
    if (!snapshot?.top || !snapshot?.bottom) {
        const error = new Error('Chưa tạo được outfit cho kế hoạch này. Hãy thêm ít nhất một áo và một quần phù hợp hơn hoặc đổi dịp mặc.');
        error.statusCode = 400;
        throw error;
    }
    return snapshot;
}

function nextRefreshFor(scheduledAt) {
    const target = new Date(scheduledAt).getTime();
    const next = Date.now() + ONE_HOUR;
    return new Date(Math.min(target, next));
}

function calendarDate(date) {
    return new Date(date).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

function buildCalendarUrl(plan) {
    const start = new Date(plan.scheduledAt);
    const end = new Date(start.getTime() + ONE_HOUR);
    const outfit = plan.outfitSnapshot || {};
    const pieces = [outfit.top, outfit.bottom, outfit.shoes]
        .filter(Boolean)
        .map(item => `${item.category || 'Món đồ'}: ${item.originalName || item.style || 'đã chọn'}`)
        .join('\n');
    const weather = plan.weather
        ? `${Math.round(plan.weather.feelsLike ?? plan.weather.temp)}°C, ${plan.weather.description || plan.weather.main || 'thời tiết dự báo'}`
        : 'Chưa có dữ liệu thời tiết.';
    const title = plan.title || `Kế hoạch outfit: ${plan.customOccasion || plan.occasion}`;
    const details = [
        'Kế hoạch outfit tạo từ AI Stylist.',
        '',
        `Dịp: ${plan.customOccasion || plan.occasion}`,
        `Thời tiết dự báo: ${weather}`,
        pieces ? `Outfit:\n${pieces}` : '',
        outfit.explanation ? `Lý do gợi ý: ${outfit.explanation}` : ''
    ].filter(Boolean).join('\n');

    const params = new URLSearchParams({
        action: 'TEMPLATE',
        text: title,
        dates: `${calendarDate(start)}/${calendarDate(end)}`,
        details,
        location: plan.location?.label || plan.location?.city || ''
    });

    return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function publicPlan(plan) {
    return {
        _id: plan._id,
        title: plan.title,
        occasion: plan.occasion,
        customOccasion: plan.customOccasion,
        scheduledAt: plan.scheduledAt,
        location: plan.location,
        weather: plan.weather,
        outfit: plan.outfitSnapshot,
        source: plan.source,
        fengShui: plan.fengShui,
        status: plan.status,
        lastWeatherRefreshAt: plan.lastWeatherRefreshAt,
        nextWeatherRefreshAt: plan.nextWeatherRefreshAt,
        calendarUrl: buildCalendarUrl(plan),
        createdAt: plan.createdAt,
        updatedAt: plan.updatedAt
    };
}

async function buildPlannedSuggestion({ userId, scheduledAt, occasion, customOccasion, location, useFengShui, fengShuiGoal }) {
    const weather = await fetchForecastWeather({
        city: location?.city || 'Quy Nhon,VN',
        lat: location?.lat,
        lon: location?.lon,
        targetAt: scheduledAt
    });

    return generateRecommendationPayload({
        userId,
        occasion,
        customOccasion,
        weatherCity: location?.city || 'Quy Nhon,VN',
        weatherLat: location?.lat,
        weatherLon: location?.lon,
        weatherOverride: weather,
        useFengShui,
        fengShuiDate: new Date(scheduledAt).toISOString().slice(0, 10),
        fengShuiGoal
    });
}

async function refreshPlanIfNeeded(plan, force = false) {
    const now = Date.now();
    const target = new Date(plan.scheduledAt).getTime();
    const due = !plan.nextWeatherRefreshAt || new Date(plan.nextWeatherRefreshAt).getTime() <= now;

    if (plan.status !== 'active' || target <= now || (!force && !due)) {
        return plan;
    }

    const payload = await buildPlannedSuggestion({
        userId: plan.userId,
        scheduledAt: plan.scheduledAt,
        occasion: plan.occasion,
        customOccasion: plan.customOccasion,
        location: plan.location,
        useFengShui: Boolean(plan.fengShui?.enabled),
        fengShuiGoal: plan.fengShui?.goal || 'can_bang'
    });

    const outfitSnapshot = requireOutfitSnapshot(payload);

    plan.weather = payload.weather;
    plan.outfitSnapshot = outfitSnapshot;
    plan.source = payload.source;
    plan.fengShui = payload.fengShui;
    plan.lastWeatherRefreshAt = new Date();
    plan.nextWeatherRefreshAt = nextRefreshFor(plan.scheduledAt);
    await plan.save();
    return plan;
}

const getPlans = async (req, res) => {
    try {
        const plans = await OutfitPlan.find({ userId: req.user._id, status: 'active' }).sort({ scheduledAt: 1 });
        const refreshed = [];
        for (const plan of plans) {
            try {
                refreshed.push(await refreshPlanIfNeeded(plan));
            } catch (error) {
                console.error('Plan refresh skipped:', error.message);
                refreshed.push(plan);
            }
        }
        res.json({ plans: refreshed.map(publicPlan) });
    } catch (error) {
        console.error('List outfit plans error:', error);
        res.status(500).json({ error: 'Không thể tải kế hoạch outfit.' });
    }
};

const createPlan = async (req, res) => {
    try {
        const {
            title = '',
            occasion = 'Hang ngay',
            customOccasion = '',
            scheduledAt,
            location = {},
            useFengShui = false,
            fengShuiGoal = 'can_bang'
        } = req.body || {};

        const target = new Date(scheduledAt);
        if (!scheduledAt || Number.isNaN(target.getTime())) {
            return res.status(400).json({ error: 'Hãy chọn ngày giờ hợp lệ cho kế hoạch.' });
        }
        if (target.getTime() <= Date.now()) {
            return res.status(400).json({ error: 'Kế hoạch cần nằm trong tương lai.' });
        }

        const payload = await buildPlannedSuggestion({
            userId: req.user._id,
            scheduledAt: target,
            occasion,
            customOccasion,
            location,
            useFengShui,
            fengShuiGoal
        });

        const outfitSnapshot = requireOutfitSnapshot(payload);

        const plan = await OutfitPlan.create({
            userId: req.user._id,
            title: title.trim() || `Outfit ${customOccasion || occasion}`,
            occasion,
            customOccasion: customOccasion.trim(),
            scheduledAt: target,
            location: {
                label: location.label || 'Quy Nhơn',
                city: location.city || 'Quy Nhon,VN',
                lat: location.lat,
                lon: location.lon
            },
            weather: payload.weather,
            outfitSnapshot,
            source: payload.source,
            fengShui: payload.fengShui,
            lastWeatherRefreshAt: new Date(),
            nextWeatherRefreshAt: nextRefreshFor(target)
        });

        res.status(201).json({ message: 'Đã tạo kế hoạch outfit.', plan: publicPlan(plan) });
    } catch (error) {
        console.error('Create outfit plan error:', error);
        res.status(error.statusCode || 500).json({ error: error.statusCode ? error.message : 'Không thể tạo kế hoạch outfit.' });
    }
};

const refreshPlan = async (req, res) => {
    try {
        const plan = await OutfitPlan.findOne({ _id: req.params.id, userId: req.user._id });
        if (!plan) return res.status(404).json({ error: 'Không tìm thấy kế hoạch.' });
        const refreshed = await refreshPlanIfNeeded(plan, true);
        res.json({ message: 'Đã cập nhật dự báo và outfit.', plan: publicPlan(refreshed) });
    } catch (error) {
        console.error('Refresh outfit plan error:', error);
        res.status(error.statusCode || 500).json({ error: error.statusCode ? error.message : 'Không thể cập nhật kế hoạch.' });
    }
};

const deletePlan = async (req, res) => {
    try {
        const plan = await OutfitPlan.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
        if (!plan) return res.status(404).json({ error: 'Không tìm thấy kế hoạch.' });
        res.json({ message: 'Đã xoá kế hoạch.' });
    } catch (error) {
        console.error('Delete outfit plan error:', error);
        res.status(500).json({ error: 'Không thể xoá kế hoạch.' });
    }
};

module.exports = {
    getPlans,
    createPlan,
    refreshPlan,
    deletePlan
};
