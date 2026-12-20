const bcrypt = require('bcrypt');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');
const { sendPasswordResetCode } = require('../services/mail.service');

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret';
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '';
const googleClient = GOOGLE_CLIENT_ID ? new OAuth2Client(GOOGLE_CLIENT_ID) : null;
const allowedGenders = ['Nam', 'Nữ', 'Khác', 'Nu', 'Khac'];
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function publicUser(user) {
    return {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role || 'user',
        status: user.status || 'active',
        authProvider: user.authProvider || 'local',
        avatarUrl: user.avatarUrl || '',
        language: user.language || 'vi',
        onboardingCompleted: user.onboardingCompleted,
        gender: user.gender,
        birthYear: user.birthYear,
        birthDate: user.birthDate ? new Date(user.birthDate).toISOString().slice(0, 10) : ''
    };
}

function signToken(user) {
    return jwt.sign({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role || 'user'
    }, JWT_SECRET, { expiresIn: '7d' });
}

function normalizeEmail(email) {
    return String(email || '').trim().toLowerCase();
}

function validatePassword(password) {
    if (!password || String(password).length < 6) {
        return 'Mật khẩu phải có ít nhất 6 ký tự';
    }
    return null;
}

function validateBirthYear(birthYear) {
    const year = Number(birthYear);
    const currentYear = new Date().getFullYear();
    if (!Number.isInteger(year) || year < 1940 || year > currentYear) {
        return 'Năm sinh không hợp lệ';
    }
    return null;
}

function validateBirthDate(birthDate) {
    if (!birthDate) return null;
    const value = String(birthDate);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return 'Ngày sinh không hợp lệ';
    }
    const date = new Date(`${value}T00:00:00.000Z`);
    const currentYear = new Date().getFullYear();
    if (Number.isNaN(date.getTime()) || date.getUTCFullYear() < 1940 || date.getUTCFullYear() > currentYear) {
        return 'Ngày sinh không hợp lệ';
    }
    return null;
}

async function ensureAdminCandidate(user) {
    const adminEmail = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const hasAdmin = await User.exists({ role: 'admin' });
    const shouldBeAdmin = !hasAdmin || (adminEmail && adminEmail === user.email);

    if (shouldBeAdmin && user.role !== 'admin') {
        user.role = 'admin';
    }
}

const register = async (req, res) => {
    try {
        const name = String(req.body.name || '').trim();
        const email = normalizeEmail(req.body.email);
        const { password } = req.body;

        if (name.length < 2 || name.length > 80) {
            return res.status(400).json({ error: 'Tên phải từ 2 đến 80 ký tự' });
        }
        if (!emailRegex.test(email)) {
            return res.status(400).json({ error: 'Email không hợp lệ' });
        }
        const passwordError = validatePassword(password);
        if (passwordError) {
            return res.status(400).json({ error: passwordError });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ error: 'Email đã được sử dụng' });
        }

        const [hashedPassword, userCount] = await Promise.all([
            bcrypt.hash(password, 10),
            User.countDocuments()
        ]);
        const adminEmail = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
        const role = userCount === 0 || (adminEmail && adminEmail === email) ? 'admin' : 'user';
        const newUser = await User.create({ name, email, password: hashedPassword, role, status: 'active' });

        res.status(201).json({
            message: 'Đăng ký thành công',
            token: signToken(newUser),
            user: publicUser(newUser)
        });
    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({ error: 'Lỗi server khi đăng ký' });
    }
};

const login = async (req, res) => {
    try {
        const email = normalizeEmail(req.body.email);
        const { password } = req.body;

        if (!emailRegex.test(email) || !password) {
            return res.status(400).json({ error: 'Email hoặc mật khẩu không hợp lệ' });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ error: 'Email hoặc mật khẩu không đúng' });
        }

        await ensureAdminCandidate(user);

        if (user.status === 'locked') {
            return res.status(403).json({ error: 'Tài khoản đã bị khóa' });
        }

        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            return res.status(400).json({ error: 'Email hoặc mật khẩu không đúng' });
        }

        user.lastLoginAt = new Date();
        await user.save();

        res.json({
            message: 'Đăng nhập thành công',
            token: signToken(user),
            user: publicUser(user)
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Lỗi server khi đăng nhập' });
    }
};

const loginWithGoogle = async (req, res) => {
    try {
        if (!googleClient || !GOOGLE_CLIENT_ID) {
            return res.status(503).json({ error: 'Đăng nhập Google chưa được cấu hình trên server.' });
        }

        const credential = String(req.body.credential || '').trim();
        if (!credential) {
            return res.status(400).json({ error: 'Thiếu mã xác thực Google.' });
        }

        const ticket = await googleClient.verifyIdToken({
            idToken: credential,
            audience: GOOGLE_CLIENT_ID
        });
        const payload = ticket.getPayload();
        const email = normalizeEmail(payload?.email);
        const googleId = payload?.sub;
        const name = String(payload?.name || payload?.given_name || email.split('@')[0] || 'Google User').trim();

        if (!googleId || !emailRegex.test(email) || payload.email_verified === false) {
            return res.status(400).json({ error: 'Tài khoản Google không hợp lệ hoặc email chưa được xác minh.' });
        }

        let user = await User.findOne({ email });
        if (user) {
            user.googleId = user.googleId || googleId;
            user.authProvider = user.authProvider || 'local';
            if (!user.avatarUrl && payload.picture) user.avatarUrl = payload.picture;
        } else {
            const [hashedPassword, userCount] = await Promise.all([
                bcrypt.hash(crypto.randomBytes(32).toString('hex'), 10),
                User.countDocuments()
            ]);
            const adminEmail = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
            const role = userCount === 0 || (adminEmail && adminEmail === email) ? 'admin' : 'user';
            user = await User.create({
                name,
                email,
                password: hashedPassword,
                authProvider: 'google',
                googleId,
                avatarUrl: payload.picture || '',
                role,
                status: 'active'
            });
        }

        await ensureAdminCandidate(user);

        if (user.status === 'locked') {
            return res.status(403).json({ error: 'Tài khoản đã bị khóa.' });
        }

        user.lastLoginAt = new Date();
        await user.save();

        res.json({
            message: 'Đăng nhập Google thành công',
            token: signToken(user),
            user: publicUser(user)
        });
    } catch (error) {
        console.error('Google login error:', error);
        res.status(401).json({ error: 'Không thể xác thực tài khoản Google. Vui lòng thử lại.' });
    }
};

const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({ error: 'Không tìm thấy người dùng' });
        }
        await ensureAdminCandidate(user);
        if (user.isModified('role')) {
            await user.save();
        }
        res.json({ user: publicUser(user) });
    } catch (error) {
        console.error('Me error:', error);
        res.status(500).json({ error: 'Lỗi server khi tải thông tin người dùng' });
    }
};

const completeOnboarding = async (req, res) => {
    try {
        const { gender, birthYear } = req.body;

        if (!allowedGenders.includes(gender)) {
            return res.status(400).json({ error: 'Giới tính không hợp lệ' });
        }
        const birthYearError = validateBirthYear(birthYear);
        if (birthYearError) {
            return res.status(400).json({ error: birthYearError });
        }

        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({ error: 'Không tìm thấy người dùng' });
        }

        user.gender = gender;
        user.birthYear = Number(birthYear);
        user.onboardingCompleted = true;
        await user.save();

        res.json({
            message: 'Cập nhật thông tin thành công',
            user: publicUser(user)
        });
    } catch (error) {
        console.error('Onboarding error:', error);
        res.status(500).json({ error: 'Lỗi server khi cập nhật thông tin' });
    }
};

const updateProfile = async (req, res) => {
    try {
        const name = String(req.body.name || '').trim();
        const { gender, birthYear, birthDate, language } = req.body;

        if (name.length < 2 || name.length > 80) {
            return res.status(400).json({ error: 'Tên phải từ 2 đến 80 ký tự' });
        }
        if (gender && !allowedGenders.includes(gender)) {
            return res.status(400).json({ error: 'Giới tính không hợp lệ' });
        }
        if (birthYear) {
            const birthYearError = validateBirthYear(birthYear);
            if (birthYearError) {
                return res.status(400).json({ error: birthYearError });
            }
        }
        const birthDateError = validateBirthDate(birthDate);
        if (birthDateError) {
            return res.status(400).json({ error: birthDateError });
        }
        if (language && !['vi', 'en'].includes(language)) {
            return res.status(400).json({ error: 'Ngôn ngữ không hợp lệ' });
        }

        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({ error: 'Không tìm thấy người dùng' });
        }

        user.name = name;
        if (gender) user.gender = gender;
        if (birthYear) user.birthYear = Number(birthYear);
        if (birthDate !== undefined) {
            user.birthDate = birthDate ? new Date(`${birthDate}T00:00:00.000Z`) : undefined;
            if (birthDate && !birthYear) {
                user.birthYear = new Date(`${birthDate}T00:00:00.000Z`).getUTCFullYear();
            }
        }
        if (language) user.language = language;
        await user.save();

        res.json({
            message: 'Cập nhật hồ sơ thành công',
            user: publicUser(user)
        });
    } catch (error) {
        console.error('Profile update error:', error);
        res.status(500).json({ error: 'Lỗi server khi cập nhật hồ sơ' });
    }
};

const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const passwordError = validatePassword(newPassword);
        if (!currentPassword || passwordError) {
            return res.status(400).json({ error: passwordError || 'Vui lòng nhập mật khẩu hiện tại' });
        }

        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({ error: 'Không tìm thấy người dùng' });
        }

        const validPassword = await bcrypt.compare(currentPassword, user.password);
        if (!validPassword) {
            return res.status(400).json({ error: 'Mật khẩu hiện tại không đúng' });
        }

        user.password = await bcrypt.hash(newPassword, 10);
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;
        await user.save();

        res.json({ message: 'Đổi mật khẩu thành công' });
    } catch (error) {
        console.error('Change password error:', error);
        res.status(500).json({ error: 'Lỗi server khi đổi mật khẩu' });
    }
};

const forgotPasswordWithEmailCode = async (req, res) => {
    try {
        const email = normalizeEmail(req.body.email);
        if (!emailRegex.test(email)) {
            return res.status(400).json({ error: 'Email không hợp lệ' });
        }

        const successMessage = 'Nếu email tồn tại trong hệ thống, mã xác nhận đã được gửi. Mã có hiệu lực trong 15 phút.';
        const user = await User.findOne({ email });
        if (!user) {
            return res.json({ message: successMessage });
        }

        const resetCode = String(crypto.randomInt(100000, 1000000));
        user.resetPasswordToken = crypto.createHash('sha256').update(resetCode).digest('hex');
        user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);
        await user.save();
        await sendPasswordResetCode({ to: user.email, name: user.name, code: resetCode });

        res.json({ message: successMessage });
    } catch (error) {
        console.error('Forgot password error:', error);
        res.status(500).json({ error: 'Lỗi server khi gửi mã đặt lại mật khẩu' });
    }
};

const resetPasswordWithEmailCode = async (req, res) => {
    try {
        const submittedCode = String(req.body.resetCode || req.body.resetToken || '').trim();
        const { newPassword } = req.body;
        const passwordError = validatePassword(newPassword);
        if (!submittedCode || passwordError) {
            return res.status(400).json({ error: passwordError || 'Thiếu mã xác nhận' });
        }

        const hashedToken = crypto.createHash('sha256').update(submittedCode).digest('hex');
        const user = await User.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpires: { $gt: new Date() }
        });

        if (!user) {
            return res.status(400).json({ error: 'Mã xác nhận không hợp lệ hoặc đã hết hạn' });
        }

        user.password = await bcrypt.hash(newPassword, 10);
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;
        await user.save();

        res.json({ message: 'Đặt lại mật khẩu thành công. Bạn có thể đăng nhập lại.' });
    } catch (error) {
        console.error('Reset password error:', error);
        res.status(500).json({ error: 'Lỗi server khi đặt lại mật khẩu' });
    }
};

module.exports = {
    register,
    login,
    loginWithGoogle,
    getMe,
    completeOnboarding,
    updateProfile,
    changePassword,
    forgotPassword: forgotPasswordWithEmailCode,
    resetPassword: resetPasswordWithEmailCode
};
