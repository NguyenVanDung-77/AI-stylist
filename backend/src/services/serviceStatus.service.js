const mongoose = require('mongoose');
const Groq = require('groq-sdk');
const { getGroqApiKeys } = require('./groqClient');
const { getOpenWeatherKeys } = require('./weatherClient');

const CACHE_TTL_MS = 45 * 1000;
let cachedStatus = null;
let cachedAt = 0;

function makeService(id, name, status, detail, checkMode, extra = {}) {
    return {
        id,
        name,
        status,
        detail,
        checkMode,
        ...extra
    };
}

function configured(value) {
    return Boolean(String(value || '').trim());
}

function configuredTryOnChain() {
    return String(process.env.TRYON_PROVIDER_CHAIN || process.env.TRYON_PROVIDER || 'huggingface')
        .split(',')
        .map(provider => provider.trim().toLowerCase())
        .filter(Boolean);
}

function groqFailureDetail(error) {
    const status = Number(error?.status || error?.response?.status);
    if (status === 401 || status === 403) return 'Không xác thực được khóa Groq.';
    if (status === 429) return 'Groq đang giới hạn tốc độ hoặc quota.';
    if (Number.isFinite(status)) return `Groq trả về HTTP ${status}.`;
    return 'Không thể kết nối Groq trong thời gian kiểm tra.';
}

async function checkMongo() {
    if (mongoose.connection.readyState !== 1 || !mongoose.connection.db) {
        return makeService('mongodb', 'MongoDB', 'unavailable', 'Chưa có kết nối cơ sở dữ liệu.', 'runtime');
    }

    try {
        await mongoose.connection.db.admin().ping();
        return makeService('mongodb', 'MongoDB', 'ready', 'Kết nối và phản hồi truy vấn ping bình thường.', 'live');
    } catch {
        return makeService('mongodb', 'MongoDB', 'unavailable', 'Kết nối MongoDB không phản hồi.', 'live');
    }
}

async function checkGroq() {
    const keys = getGroqApiKeys();
    const textModel = process.env.GROQ_TEXT_MODEL || 'qwen/qwen3.8-27b';
    const visionModel = process.env.GROQ_VISION_MODEL || 'qwen/qwen3.8-27b';

    if (keys.length === 0) {
        return [
            makeService('groq-text', 'Groq - văn bản', 'unavailable', 'Chưa cấu hình GROQ_API_KEY hoặc GROQ_API_KEYS.', 'configuration', { model: textModel }),
            makeService('groq-vision', 'Groq - phân tích ảnh', 'unavailable', 'Chưa có khóa Groq để kiểm tra model ảnh.', 'configuration', { model: visionModel })
        ];
    }

    const attempts = await Promise.all(keys.map(async (apiKey) => {
        try {
            const client = new Groq({ apiKey, timeout: 10000 });
            const response = await client.models.list();
            const models = new Set(Array.from(response.data || response || []).map(model => model.id));
            return { ok: true, models };
        } catch (error) {
            return { ok: false, error };
        }
    }));

    const validAttempts = attempts.filter(attempt => attempt.ok);
    const lastFailure = attempts.find(attempt => !attempt.ok)?.error;
    const textAvailable = validAttempts.some(attempt => attempt.models.has(textModel));
    const visionAvailable = validAttempts.some(attempt => attempt.models.has(visionModel));
    const keySummary = `${validAttempts.length}/${keys.length} khóa phản hồi`;

    const textService = textAvailable
        ? makeService('groq-text', 'Groq - văn bản', 'ready', `${keySummary}; model ${textModel} sẵn sàng.`, 'live', { model: textModel, validKeyCount: validAttempts.length, configuredKeyCount: keys.length })
        : makeService(
            'groq-text',
            'Groq - văn bản',
            'unavailable',
            validAttempts.length ? `Model ${textModel} không có trong danh sách model được cấp quyền.` : groqFailureDetail(lastFailure),
            'live',
            { model: textModel, validKeyCount: validAttempts.length, configuredKeyCount: keys.length }
        );

    const visionService = visionAvailable
        ? makeService('groq-vision', 'Groq - phân tích ảnh', 'ready', `${keySummary}; model ${visionModel} sẵn sàng.`, 'live', { model: visionModel, validKeyCount: validAttempts.length, configuredKeyCount: keys.length })
        : makeService(
            'groq-vision',
            'Groq - phân tích ảnh',
            'unavailable',
            validAttempts.length ? `Model ${visionModel} không có hoặc tài khoản chưa được cấp quyền.` : groqFailureDetail(lastFailure),
            'live',
            { model: visionModel, validKeyCount: validAttempts.length, configuredKeyCount: keys.length }
        );

    return [textService, visionService];
}

function checkLightX() {
    const providers = configuredTryOnChain();
    const enabled = providers.includes('lightx');
    const fallbackEnabled = providers.includes('mock') && String(process.env.TRYON_FALLBACK_TO_MOCK || 'true').toLowerCase() !== 'false';

    if (!enabled) {
        return makeService('lightx', 'LightX thử đồ', 'not_configured', 'LightX không nằm trong chuỗi provider thử đồ hiện tại.', 'configuration');
    }

    if (!configured(process.env.LIGHTX_API_KEY)) {
        return makeService(
            'lightx',
            'LightX thử đồ',
            fallbackEnabled ? 'degraded' : 'unavailable',
            fallbackEnabled ? 'Thiếu LIGHTX_API_KEY; hệ thống sẽ chuyển sang chế độ demo.' : 'Thiếu LIGHTX_API_KEY và không có fallback demo.',
            'configuration'
        );
    }

    return makeService(
        'lightx',
        'LightX thử đồ',
        'configured',
        fallbackEnabled ? 'Đã cấu hình key; LightX sẽ được gọi khi tạo ảnh, lỗi sẽ chuyển sang demo.' : 'Đã cấu hình key và đang là provider thử đồ chính.',
        'configuration'
    );
}

function checkWeather() {
    const count = getOpenWeatherKeys().length;
    return count > 0
        ? makeService('openweather', 'OpenWeather', 'configured', `${count} khóa đã cấu hình cho dữ liệu thời tiết.`, 'configuration')
        : makeService('openweather', 'OpenWeather', 'not_configured', 'Chưa có khóa OpenWeather; các luồng thời tiết có thể dùng dữ liệu dự phòng.', 'configuration');
}

function checkSmtp() {
    const ready = configured(process.env.SMTP_HOST) && configured(process.env.SMTP_USER) && configured(process.env.SMTP_PASS);
    return ready
        ? makeService('smtp', 'SMTP đặt lại mật khẩu', 'configured', 'Đã có host, tài khoản và mật khẩu SMTP.', 'configuration')
        : makeService('smtp', 'SMTP đặt lại mật khẩu', 'not_configured', 'Chưa cấu hình đủ SMTP; ở môi trường phát triển mã đặt lại được ghi ở log server.', 'configuration');
}

function overallStatus(services) {
    const requiredUnavailable = services.some(service => ['backend', 'mongodb'].includes(service.id) && service.status === 'unavailable');
    if (requiredUnavailable) return 'unavailable';

    const hasDegradation = services.some(service => ['degraded', 'unavailable'].includes(service.status));
    return hasDegradation ? 'degraded' : 'ready';
}

async function buildSystemStatus() {
    const [mongo, groq] = await Promise.all([checkMongo(), checkGroq()]);
    const services = [
        makeService('backend', 'Backend API', 'ready', `Đang chạy ${Math.floor(process.uptime() / 60)} phút.`, 'runtime'),
        mongo,
        ...groq,
        checkLightX(),
        checkWeather(),
        checkSmtp()
    ];

    return {
        checkedAt: new Date().toISOString(),
        overall: overallStatus(services),
        services
    };
}

async function getSystemStatus({ refresh = false } = {}) {
    const now = Date.now();
    if (!refresh && cachedStatus && now - cachedAt < CACHE_TTL_MS) {
        return { ...cachedStatus, fromCache: true };
    }

    cachedStatus = await buildSystemStatus();
    cachedAt = now;
    return { ...cachedStatus, fromCache: false };
}

module.exports = {
    getSystemStatus
};
