const express = require('express');
const router = express.Router();
const { authenticateToken, isOwner } = require('../middleware/auth.middleware');

router.get('/', (req, res) => {
  const pointsToRupeesRatio = Number(process.env.POINTS_TO_RUPEES_RATIO) || 0.1;

  res.json({
    provider: 'RazorpayX',
    payoutsEnabled: false,
    pointsPerRupee: Math.round(1 / pointsToRupeesRatio),
    message: 'Cash payouts are unavailable until RazorpayX Payouts onboarding and server-side integration are complete.',
  });
});

router.post('/redeem', authenticateToken, (req, res) => {
  res.status(503).json({
    error: 'Cash payouts are not enabled. No points have been deducted.',
  });
});

router.get('/:userId/redemptions', authenticateToken, isOwner, (req, res) => {
  res.status(503).json({
    error: 'Redemption history is unavailable until RazorpayX Payouts are configured.',
  });
});

module.exports = router;
