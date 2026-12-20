const fs = require('fs');
const path = require('path');
const multer = require('multer');
const TryOnSession = require('../models/TryOnSession');
const WardrobeItem = require('../models/WardrobeItem');
const BodyProfile = require('../models/BodyProfile');
const { generateTryOnChain } = require('../services/tryOnProvider');

function normalizeCategory(category = '') {
    return String(category)
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D')
        .toLowerCase()
        .trim();
}

function isUpperCategory(category) {
    return ['tops', 'ao', 'outerwear', 'khoac', 'ao khoac', 'dresses', 'vay'].includes(normalizeCategory(category));
}

function isBottomCategory(category) {
    return ['bottoms', 'quan'].includes(normalizeCategory(category));
}

function isSupportedCategory(category) {
    return isUpperCategory(category) || isBottomCategory(category);
}

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadDir = path.join(__dirname, '../../uploads');
        if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        cb(null, `tryon-${Date.now()}-${Math.round(Math.random() * 1E9)}${path.extname(file.originalname)}`);
    }
});

const tryOnUpload = multer({
    storage,
    limits: { fileSize: 8 * 1024 * 1024 },
    fileFilter: function (req, file, cb) {
        if (!['image/jpeg', 'image/png', 'image/webp', 'image/avif'].includes(file.mimetype)) {
            return cb(new Error('Chỉ hỗ trợ ảnh JPG, PNG, WEBP hoặc AVIF.'));
        }
        cb(null, true);
    }
});

function buildPrompt(items, bodyProfile) {
    const names = items
        .map(item => `${item.category || 'món đồ'} ${item.color_family || ''} ${item.style || ''}`.trim())
        .join(', ');
    const body = bodyProfile
        ? `Chiều cao ${bodyProfile.heightCm || 'chưa rõ'}cm, cân nặng ${bodyProfile.weightKg || 'chưa rõ'}kg, fit thích ${bodyProfile.fitPreference || 'vừa vặn'}.`
        : 'Chưa có hồ sơ vóc dáng.';

    return [
        'Tạo ảnh thử đồ ảo chân thực, giữ gương mặt và dáng người tự nhiên.',
        `Trang phục cần thử: ${names}.`,
        body,
        'Ảnh thời trang sạch, ánh sáng tự nhiên, không làm méo khuôn mặt.'
    ].join(' ');
}

function orderGarments(items) {
    const upper = items.find(item => isUpperCategory(item.category));
    const bottom = items.find(item => isBottomCategory(item.category));
    return [upper, bottom].filter(Boolean);
}

function validateGarments(items) {
    if (items.length > 2) return 'Chỉ hỗ trợ tối đa một món trên và một quần trong mỗi lượt thử.';
    if (items.some(item => !isSupportedCategory(item.category))) {
        return 'Thử đồ AI hiện chỉ hỗ trợ áo, áo khoác, váy hoặc quần.';
    }
    if (items.filter(item => isUpperCategory(item.category)).length > 1) {
        return 'Chỉ chọn một áo, áo khoác hoặc váy.';
    }
    if (items.filter(item => isBottomCategory(item.category)).length > 1) {
        return 'Chỉ chọn một quần.';
    }
    return null;
}

const createTryOn = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'Vui lòng chọn ảnh người rõ mặt và thân trên/toàn thân.' });
        }

        const itemIds = String(req.body.itemIds || '')
            .split(',')
            .map(id => id.trim())
            .filter(Boolean);

        if (!itemIds.length) {
            return res.status(400).json({ error: 'Vui lòng chọn ít nhất một món đồ để thử.' });
        }

        const items = await WardrobeItem.find({ _id: { $in: itemIds }, userId: req.user._id });
        if (!items.length) {
            return res.status(404).json({ error: 'Không tìm thấy món đồ trong tủ.' });
        }

        const validationError = validateGarments(items);
        if (validationError) return res.status(400).json({ error: validationError });

        const bodyProfile = await BodyProfile.findOne({ userId: req.user._id });
        const personImageUrl = `/uploads/${req.file.filename}`;
        const orderedItems = orderGarments(items);
        const prompt = buildPrompt(orderedItems, bodyProfile);
        const session = await TryOnSession.create({
            userId: req.user._id,
            personImageUrl,
            itemIds: orderedItems.map(item => item._id),
            prompt,
            status: 'pending'
        });

        try {
            const generated = await generateTryOnChain({
                personImageUrl,
                garments: orderedItems,
                prompt
            });

            session.provider = generated.provider;
            session.resultImageUrl = generated.resultImageUrl;
            session.note = generated.note;
            session.status = 'completed';
            await session.save();

            const populated = await TryOnSession.findById(session._id).populate('itemIds');
            return res.status(201).json({ session: populated });
        } catch (error) {
            const fallbackEnabled = process.env.TRYON_FALLBACK_TO_MOCK !== 'false';
            if (fallbackEnabled) {
                session.status = 'completed';
                session.provider = 'mock-fallback';
                session.error = error.message;
                session.resultImageUrl = personImageUrl;
                session.note = 'Đang hiển thị ảnh demo để giữ luồng thử đồ ổn định. Provider AI thật đang bị giới hạn, có thể thử lại sau.';
                await session.save();

                const populated = await TryOnSession.findById(session._id).populate('itemIds');
                return res.status(201).json({
                    session: populated,
                    warning: 'Provider AI thật đang bị giới hạn, hệ thống tạm hiển thị kết quả demo.'
                });
            }

            session.status = 'failed';
            session.provider = process.env.TRYON_PROVIDER || 'mock';
            session.error = error.message;
            session.resultImageUrl = personImageUrl;
            session.note = 'Provider thử đồ đang lỗi hoặc bị giới hạn. Phiên đã được lưu để thử lại sau.';
            await session.save();

            const populated = await TryOnSession.findById(session._id).populate('itemIds');
            return res.status(202).json({ session: populated, warning: session.note });
        }
    } catch (error) {
        console.error('Create try-on error:', error);
        res.status(500).json({ error: 'Lỗi server khi tạo phiên thử đồ.' });
    }
};

const listTryOns = async (req, res) => {
    try {
        const sessions = await TryOnSession.find({ userId: req.user._id })
            .populate('itemIds')
            .sort({ createdAt: -1 })
            .limit(24);
        res.json({ sessions });
    } catch (error) {
        console.error('List try-on error:', error);
        res.status(500).json({ error: 'Lỗi server khi tải lịch sử thử đồ.' });
    }
};

module.exports = {
    tryOnUpload,
    createTryOn,
    listTryOns
};
