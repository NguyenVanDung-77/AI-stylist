const bcrypt = require('bcrypt');
const User = require('../models/User');
const WardrobeItem = require('../models/WardrobeItem');
const Outfit = require('../models/Outfit');
const AuditLog = require('../models/AuditLog');
const Taxonomy = require('../models/Taxonomy');
const TryOnSession = require('../models/TryOnSession');
const WearLog = require('../models/WearLog');
const WishlistItem = require('../models/WishlistItem');
const { getSystemStatus } = require('../services/serviceStatus.service');

const SUPER_ADMIN_EMAIL = 'admin_stylist@gmail.com';

const metricLabels = {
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
    Casual: 'Thường ngày',
    Minimalist: 'Tối giản',
    Formal: 'Trang trọng',
    Streetwear: 'Đường phố',
    Sporty: 'Thể thao',
    Vintage: 'Cổ điển',
    Unknown: 'Chưa rõ',
    'Hang ngay': 'Hằng ngày',
    'Di choi': 'Đi chơi',
    'Cong so': 'Công sở',
    'Hen ho': 'Hẹn hò',
    'Tiec tung': 'Tiệc tùng',
    'The thao': 'Thể thao'
};

const providerLabels = {
    mock: 'Demo ổn định',
    huggingface: 'HuggingFace',
    'huggingface:yisol/IDM-VTON': 'HuggingFace IDM-VTON',
    lightx: 'LightX',
    mirrago: 'Mirrago'
};

function isSuperAdmin(user) {
    return user?.email === SUPER_ADMIN_EMAIL;
}

function displayMetric(value) {
    return metricLabels[value] || value || 'Chưa rõ';
}

function displayProvider(value = '') {
    if (!value) return 'Chưa rõ';
    if (providerLabels[value]) return providerLabels[value];
    if (value.startsWith('chain:mock')) return 'Chuỗi demo';
    if (value.startsWith('chain:lightx')) return 'Chuỗi LightX';
    if (value.startsWith('chain:mirrago')) return 'Chuỗi Mirrago';
    if (value.startsWith('chain:huggingface')) return 'Chuỗi HuggingFace';
    return value;
}

function mapTopEntries(entries, mapper = displayMetric) {
    return entries.map(item => ({
        name: item._id || 'Unknown',
        label: mapper(item._id || 'Unknown'),
        count: item.count
    }));
}

function publicAdminUser(user) {
    return {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role || 'user',
        status: user.status || 'active',
        onboardingCompleted: user.onboardingCompleted,
        gender: user.gender,
        birthYear: user.birthYear,
        lastLoginAt: user.lastLoginAt,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
    };
}

async function logAdminAction(req, action, targetType, targetId, metadata = {}) {
    await AuditLog.create({
        actorId: req.user._id,
        actorRole: req.user.role,
        action,
        targetType,
        targetId,
        metadata
    });
}

const getDashboard = async (req, res) => {
    try {
        const [
            totalUsers,
            activeUsers,
            lockedUsers,
            adminUsers,
            wardrobeItems,
            favoriteItems,
            outfits,
            favoriteOutfits,
            aiAnalyzedItems,
            wearLogs,
            openWishlist,
            tryOnSessions,
            providerErrors,
            recentUsers,
            topCategories,
            topStyles,
            topOccasions,
            topTryOnProviders
        ] = await Promise.all([
            User.countDocuments(),
            User.countDocuments({ status: 'active' }),
            User.countDocuments({ status: 'locked' }),
            User.countDocuments({ role: 'admin' }),
            WardrobeItem.countDocuments(),
            WardrobeItem.countDocuments({ isFavorite: true }),
            Outfit.countDocuments(),
            Outfit.countDocuments({ isFavorite: true }),
            WardrobeItem.countDocuments({ metadata_source: { $in: ['imported', 'ai'] } }),
            WearLog.countDocuments(),
            WishlistItem.countDocuments({ status: 'open' }),
            TryOnSession.countDocuments(),
            TryOnSession.countDocuments({
                $and: [
                    {
                        $or: [
                            { status: 'failed' },
                            { error: { $exists: true, $ne: '' } },
                            { note: { $regex: 'lỗi|giới hạn', $options: 'i' } }
                        ]
                    },
                    { provider: { $not: /^mock$/i } },
                    { provider: { $not: /^chain:mock/i } }
                ]
            }),
            User.find().sort({ createdAt: -1 }).limit(5).select('name email role status createdAt lastLoginAt'),
            WardrobeItem.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 5 }]),
            WardrobeItem.aggregate([{ $group: { _id: '$style', count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 5 }]),
            Outfit.aggregate([{ $group: { _id: '$occasion', count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 5 }]),
            TryOnSession.aggregate([{ $group: { _id: '$provider', count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 5 }])
        ]);

        res.json({
            summary: {
                totalUsers,
                activeUsers,
                lockedUsers,
                adminUsers,
                wardrobeItems,
                favoriteItems,
                outfits,
                favoriteOutfits,
                aiAnalyzedItems,
                wearLogs,
                openWishlist,
                tryOnSessions,
                providerErrors
            },
            recentUsers: recentUsers.map(publicAdminUser),
            topCategories: mapTopEntries(topCategories),
            topStyles: mapTopEntries(topStyles),
            topOccasions: mapTopEntries(topOccasions),
            topTryOnProviders: mapTopEntries(topTryOnProviders, displayProvider)
        });
    } catch (error) {
        console.error('Admin dashboard error:', error);
        res.status(500).json({ error: 'Lỗi server khi tải dashboard admin' });
    }
};

const getServiceStatus = async (req, res) => {
    try {
        const refresh = String(req.query.refresh || '').toLowerCase() === 'true';
        const status = await getSystemStatus({ refresh });
        res.json(status);
    } catch (error) {
        console.error('Admin service status error:', error);
        res.status(500).json({ error: 'Không thể kiểm tra trạng thái dịch vụ.' });
    }
};

const getUsers = async (req, res) => {
    try {
        const { search = '', role = '', status = '' } = req.query;
        const query = {};

        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
            ];
        }
        if (['user', 'admin'].includes(role)) query.role = role;
        if (['active', 'locked'].includes(status)) query.status = status;

        const users = await User.find(query).sort({ createdAt: -1 }).limit(100);
        res.json({ users: users.map(publicAdminUser), total: users.length });
    } catch (error) {
        console.error('Admin users error:', error);
        res.status(500).json({ error: 'Lỗi server khi tải danh sách user' });
    }
};

const updateUserStatus = async (req, res) => {
    try {
        const { status } = req.body;
        if (!['active', 'locked'].includes(status)) {
            return res.status(400).json({ error: 'Trạng thái không hợp lệ' });
        }

        if (req.params.id === req.user._id && status === 'locked') {
            return res.status(400).json({ error: 'Admin không thể tự khóa tài khoản của mình' });
        }

        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ error: 'Không tìm thấy user' });
        }

        if (isSuperAdmin(user)) {
            return res.status(400).json({ error: 'Không thể khóa super admin' });
        }

        const previousStatus = user.status;
        user.status = status;
        await user.save();
        await logAdminAction(req, 'update_user_status', 'user', String(user._id), { previousStatus, status });

        res.json({ message: 'Cập nhật trạng thái user thành công', user: publicAdminUser(user) });
    } catch (error) {
        console.error('Admin update status error:', error);
        res.status(500).json({ error: 'Lỗi server khi cập nhật trạng thái user' });
    }
};

const updateUserRole = async (req, res) => {
    try {
        const { role } = req.body;
        if (!['user', 'admin'].includes(role)) {
            return res.status(400).json({ error: 'Role không hợp lệ' });
        }

        if (req.params.id === req.user._id && role === 'user') {
            return res.status(400).json({ error: 'Admin không thể tự hạ quyền tài khoản của mình' });
        }

        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ error: 'Không tìm thấy user' });
        }

        if (isSuperAdmin(user)) {
            return res.status(400).json({ error: 'Không thể đổi role của super admin' });
        }

        const previousRole = user.role;
        user.role = role;
        await user.save();
        await logAdminAction(req, 'update_user_role', 'user', String(user._id), { previousRole, role });

        res.json({ message: 'Cập nhật role user thành công', user: publicAdminUser(user) });
    } catch (error) {
        console.error('Admin update role error:', error);
        res.status(500).json({ error: 'Lỗi server khi cập nhật role user' });
    }
};

const updateUserPassword = async (req, res) => {
    try {
        const { newPassword } = req.body;
        if (!newPassword || String(newPassword).length < 6) {
            return res.status(400).json({ error: 'Mật khẩu mới phải có ít nhất 6 ký tự' });
        }

        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ error: 'Không tìm thấy user' });
        }

        if (isSuperAdmin(user) && req.user.email !== SUPER_ADMIN_EMAIL) {
            return res.status(400).json({ error: 'Không thể đổi mật khẩu super admin' });
        }

        user.password = await bcrypt.hash(String(newPassword), 10);
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;
        await user.save();
        await logAdminAction(req, 'reset_user_password', 'user', String(user._id), { email: user.email });

        res.json({ message: 'Đã cập nhật mật khẩu', user: publicAdminUser(user) });
    } catch (error) {
        console.error('Admin reset password error:', error);
        res.status(500).json({ error: 'Lỗi server khi cập nhật mật khẩu' });
    }
};

const getAuditLogs = async (req, res) => {
    try {
        const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(50);
        res.json({ logs });
    } catch (error) {
        console.error('Admin audit logs error:', error);
        res.status(500).json({ error: 'Lỗi server khi tải audit log' });
    }
};

const getTaxonomies = async (req, res) => {
    try {
        const query = {};
        if (req.query.type) query.type = req.query.type;
        const taxonomies = await Taxonomy.find(query).sort({ type: 1, sortOrder: 1, code: 1 });
        res.json({ taxonomies });
    } catch (error) {
        console.error('Admin taxonomy list error:', error);
        res.status(500).json({ error: 'Lỗi server khi tải danh mục' });
    }
};

const createTaxonomy = async (req, res) => {
    try {
        const { type, code, label = {}, description = {}, sortOrder = 0 } = req.body;
        const taxonomy = await Taxonomy.create({
            type,
            code: String(code || '').trim(),
            label: {
                vi: String(label.vi || '').trim(),
                en: String(label.en || code || '').trim()
            },
            description: {
                vi: String(description.vi || '').trim(),
                en: String(description.en || '').trim()
            },
            sortOrder: Number(sortOrder) || 0,
            createdBy: req.user._id
        });
        await logAdminAction(req, 'create_taxonomy', 'taxonomy', String(taxonomy._id), { type, code });
        res.status(201).json({ message: 'Đã tạo danh mục', taxonomy });
    } catch (error) {
        console.error('Admin taxonomy create error:', error);
        res.status(500).json({ error: error.code === 11000 ? 'Code danh mục đã tồn tại' : 'Lỗi server khi tạo danh mục' });
    }
};

const updateTaxonomy = async (req, res) => {
    try {
        const taxonomy = await Taxonomy.findById(req.params.id);
        if (!taxonomy) return res.status(404).json({ error: 'Không tìm thấy danh mục' });

        const { label = {}, description = {}, sortOrder, isActive } = req.body;
        if (label.vi !== undefined) taxonomy.label.vi = String(label.vi || '').trim();
        if (label.en !== undefined) taxonomy.label.en = String(label.en || '').trim();
        if (description.vi !== undefined) taxonomy.description.vi = String(description.vi || '').trim();
        if (description.en !== undefined) taxonomy.description.en = String(description.en || '').trim();
        if (sortOrder !== undefined) taxonomy.sortOrder = Number(sortOrder) || 0;
        if (isActive !== undefined) taxonomy.isActive = Boolean(isActive);

        await taxonomy.save();
        await logAdminAction(req, 'update_taxonomy', 'taxonomy', String(taxonomy._id), { code: taxonomy.code, isActive: taxonomy.isActive });
        res.json({ message: 'Đã cập nhật danh mục', taxonomy });
    } catch (error) {
        console.error('Admin taxonomy update error:', error);
        res.status(500).json({ error: 'Lỗi server khi cập nhật danh mục' });
    }
};

module.exports = {
    getDashboard,
    getServiceStatus,
    getUsers,
    updateUserStatus,
    updateUserRole,
    updateUserPassword,
    getAuditLogs,
    getTaxonomies,
    createTaxonomy,
    updateTaxonomy
};
