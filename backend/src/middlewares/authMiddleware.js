const jwt = require('jsonwebtoken');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret';

const requireAuth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        const token = authHeader && authHeader.split(' ')[1];

        if (!token) {
            return res.status(401).json({ error: 'Bạn cần đăng nhập để tiếp tục' });
        }

        const decoded = jwt.verify(token, JWT_SECRET);
        const user = await User.findById(decoded._id).select('_id name email role status onboardingCompleted gender birthYear language');

        if (!user) {
            return res.status(401).json({ error: 'Tài khoản không tồn tại' });
        }

        if (user.status === 'locked') {
            return res.status(403).json({ error: 'Tài khoản đã bị khóa' });
        }

        req.user = {
            _id: String(user._id),
            name: user.name,
            email: user.email,
            role: user.role,
            status: user.status,
            onboardingCompleted: user.onboardingCompleted,
            gender: user.gender,
            birthYear: user.birthYear,
            language: user.language
        };
        next();
    } catch {
        return res.status(403).json({ error: 'Phiên đăng nhập không hợp lệ' });
    }
};

const requireAdmin = (req, res, next) => {
    if (req.user?.role !== 'admin') {
        return res.status(403).json({ error: 'Bạn không có quyền quản trị' });
    }
    next();
};

module.exports = { requireAuth, requireAdmin };
