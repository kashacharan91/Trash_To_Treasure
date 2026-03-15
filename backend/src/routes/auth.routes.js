const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const authController = require('../controllers/auth.controller');

// Validation middleware
const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

// Sign Up Route
router.post('/signup', [
  body('email').optional().isEmail(),
  body('phone_number').optional().matches(/^[0-9]{10}$/),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('first_name').notEmpty(),
  body('last_name').notEmpty(),
  validateRequest
], authController.signup);

// Send OTP
router.post('/send-otp', [
  body('phone_number').matches(/^[0-9]{10}$/)
], authController.sendOTP);

// Verify OTP
router.post('/verify-otp', [
  body('phone_number').matches(/^[0-9]{10}$/),
  body('otp').isLength({ min: 6, max: 6 })
], authController.verifyOTP);

// Login Route
router.post('/login', [
  body('email').optional().isEmail(),
  body('phone_number').optional().matches(/^[0-9]{10}$/),
  body('password').notEmpty(),
  validateRequest
], authController.login);

// Refresh Token
router.post('/refresh-token', authController.refreshToken);

// Google OAuth Callback
router.post('/google-auth', authController.googleAuth);

// Logout
router.post('/logout', authController.logout);

// Verify Email
router.get('/verify-email/:token', authController.verifyEmail);

// Request Password Reset
router.post('/forgot-password', [
  body('email').isEmail(),
  validateRequest
], authController.forgotPassword);

// Reset Password
router.post('/reset-password', [
  body('token').notEmpty(),
  body('password').isLength({ min: 6 }),
  validateRequest
], authController.resetPassword);

module.exports = router;
