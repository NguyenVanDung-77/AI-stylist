const StyleProfile = require('../models/StyleProfile');
const BodyProfile = require('../models/BodyProfile');

const listFields = ['preferredStyles', 'avoidStyles', 'preferredColors', 'avoidColors', 'preferredFits', 'commonOccasions'];

function normalizeList(value) {
    if (!Array.isArray(value)) return [];
    return value.map(item => String(item).trim()).filter(Boolean).slice(0, 20);
}

function publicProfile(styleProfile, bodyProfile) {
    return {
        styleProfile: styleProfile || {
            preferredStyles: [],
            avoidStyles: [],
            preferredColors: [],
            avoidColors: [],
            preferredFits: [],
            boldnessLevel: 'medium',
            commonOccasions: [],
            notes: ''
        },
        bodyProfile: bodyProfile || {
            heightCm: '',
            weightKg: '',
            bodyShape: '',
            fitPreference: 'regular',
            comfortNotes: ''
        }
    };
}

const getProfile = async (req, res) => {
    try {
        const [styleProfile, bodyProfile] = await Promise.all([
            StyleProfile.findOne({ userId: req.user._id }),
            BodyProfile.findOne({ userId: req.user._id })
        ]);
        res.json(publicProfile(styleProfile, bodyProfile));
    } catch (error) {
        console.error('Extended profile load error:', error);
        res.status(500).json({ error: 'Lỗi server khi tải hồ sơ phong cách' });
    }
};

const updateStyleProfile = async (req, res) => {
    try {
        const payload = {};
        listFields.forEach(field => {
            if (req.body[field] !== undefined) payload[field] = normalizeList(req.body[field]);
        });
        if (['low', 'medium', 'high'].includes(req.body.boldnessLevel)) {
            payload.boldnessLevel = req.body.boldnessLevel;
        }
        if (req.body.notes !== undefined) {
            payload.notes = String(req.body.notes || '').slice(0, 1000);
        }

        const styleProfile = await StyleProfile.findOneAndUpdate(
            { userId: req.user._id },
            { $set: payload, $setOnInsert: { userId: req.user._id } },
            { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
        );
        res.json({ message: 'Đã lưu hồ sơ phong cách', styleProfile });
    } catch (error) {
        console.error('Style profile save error:', error);
        res.status(500).json({ error: 'Lỗi server khi lưu hồ sơ phong cách' });
    }
};

const updateBodyProfile = async (req, res) => {
    try {
        const payload = {
            bodyShape: String(req.body.bodyShape || '').slice(0, 80),
            fitPreference: ['slim', 'regular', 'relaxed', 'oversized'].includes(req.body.fitPreference)
                ? req.body.fitPreference
                : 'regular',
            comfortNotes: String(req.body.comfortNotes || '').slice(0, 1000)
        };

        if (req.body.heightCm !== '' && req.body.heightCm !== undefined) {
            payload.heightCm = Number(req.body.heightCm);
        }
        if (req.body.weightKg !== '' && req.body.weightKg !== undefined) {
            payload.weightKg = Number(req.body.weightKg);
        }

        const bodyProfile = await BodyProfile.findOneAndUpdate(
            { userId: req.user._id },
            { $set: payload, $setOnInsert: { userId: req.user._id } },
            { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true, runValidators: true }
        );
        res.json({ message: 'Đã lưu hồ sơ vóc dáng', bodyProfile });
    } catch (error) {
        console.error('Body profile save error:', error);
        res.status(500).json({ error: 'Lỗi server khi lưu hồ sơ vóc dáng' });
    }
};

module.exports = {
    getProfile,
    updateStyleProfile,
    updateBodyProfile
};
