const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth.middleware');

// Get Available Rewards
router.get('/', authenticateToken, async (req, res) => {
  try {
    const rewards = [
      { id: 1, title: 'Coffee Shop - 20% Off', points: '200', category: 'coupons', icon: '☕' },
      { id: 2, title: 'Grocery Store - $5 Off', points: '350', category: 'coupons', icon: '🛒' },
      { id: 3, title: 'Eco Store - 30% Off', points: '500', category: 'coupons', icon: '🌿' },
      { id: 4, title: 'Restaurant - Free Meal', points: '1000', category: 'coupons', icon: '🍽️' },
    ];
    res.json(rewards);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// Redeem Reward
router.post('/redeem', authenticateToken, async (req, res) => {
  try {
    res.json({ message: 'Redeem reward' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get User Redemptions
router.get('/:userId/redemptions', authenticateToken, async (req, res) => {
  try {
    res.json({ message: 'Get user redemptions' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
