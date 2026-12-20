const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middlewares/authMiddleware');
const authController = require('../controllers/auth.controller');
const {
  authLimiter,
  loginLimiter,
  registerLimiter,
  passwordResetLimiter,
} = require('../middlewares/rateLimiters');

router.use(authLimiter);

router.post('/register', registerLimiter, authController.register);
router.post('/login', loginLimiter, authController.login);
router.post('/google', loginLimiter, authController.loginWithGoogle);
router.get('/me', requireAuth, authController.getMe);
router.post('/onboarding', requireAuth, authController.completeOnboarding);
router.put('/profile', requireAuth, authController.updateProfile);
router.put('/change-password', requireAuth, authController.changePassword);
router.post('/forgot-password', passwordResetLimiter, authController.forgotPassword);
router.post('/reset-password', passwordResetLimiter, authController.resetPassword);

module.exports = router;
