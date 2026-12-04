const express = require('express');
const router = express.Router();
const UserController = require('../controllers/user.controller');
const { authenticateToken, isOwner } = require('../middleware/auth.middleware');

// Get User Profile
router.get('/:userId', authenticateToken, isOwner, UserController.getProfile);

// Update User Profile
router.put('/:userId', authenticateToken, isOwner, UserController.updateProfile);

// Get User Wallet
router.get('/:userId/wallet', authenticateToken, isOwner, UserController.getWallet);

// Get User Statistics
router.get('/:userId/stats', authenticateToken, isOwner, UserController.getStats);

// Generate a platform-issued certificate from verified collection records.
router.get('/:userId/certificate', authenticateToken, isOwner, UserController.getCertificate);

// Get Transactions
router.get('/:userId/transactions', authenticateToken, isOwner, UserController.getTransactions);

// Get Badges
router.get('/:userId/badges', authenticateToken, isOwner, UserController.getBadges);

module.exports = router;

