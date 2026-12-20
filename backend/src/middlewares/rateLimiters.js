const rateLimit = require('express-rate-limit');

const toNumber = (value, fallback) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

const commonOptions = {
  standardHeaders: true,
  legacyHeaders: false,
};

const authLimiter = rateLimit({
  windowMs: toNumber(process.env.AUTH_RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000),
  max: toNumber(process.env.AUTH_RATE_LIMIT_MAX, 80),
  message: {
    error: 'Bạn thao tác quá nhanh. Vui lòng thử lại sau ít phút.',
  },
  ...commonOptions,
});

const loginLimiter = rateLimit({
  windowMs: toNumber(process.env.LOGIN_RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000),
  max: toNumber(process.env.LOGIN_RATE_LIMIT_MAX, 12),
  skipSuccessfulRequests: true,
  message: {
    error: 'Đăng nhập sai hoặc quá nhanh nhiều lần. Vui lòng thử lại sau ít phút.',
  },
  ...commonOptions,
});

const registerLimiter = rateLimit({
  windowMs: toNumber(process.env.REGISTER_RATE_LIMIT_WINDOW_MS, 60 * 60 * 1000),
  max: toNumber(process.env.REGISTER_RATE_LIMIT_MAX, 5),
  message: {
    error: 'Bạn đã tạo quá nhiều tài khoản trong thời gian ngắn. Vui lòng thử lại sau.',
  },
  ...commonOptions,
});

const passwordResetLimiter = rateLimit({
  windowMs: toNumber(process.env.PASSWORD_RESET_RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000),
  max: toNumber(process.env.PASSWORD_RESET_RATE_LIMIT_MAX, 5),
  message: {
    error: 'Bạn yêu cầu mã quá nhiều lần. Vui lòng thử lại sau ít phút.',
  },
  ...commonOptions,
});

module.exports = {
  authLimiter,
  loginLimiter,
  registerLimiter,
  passwordResetLimiter,
};
