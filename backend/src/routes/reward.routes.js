const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth.middleware');
const pool = require('../config/database');

const availableRewards = [
  { id: 1, title: 'Coffee Shop - 20% Off', points: 200, category: 'coupons', icon: '☕' },
  { id: 2, title: 'Grocery Store - $5 Off', points: 350, category: 'coupons', icon: '🛒' },
  { id: 3, title: 'Eco Store - 30% Off', points: 500, category: 'coupons', icon: '🌿' },
  { id: 4, title: 'Restaurant - Free Meal', points: 1000, category: 'coupons', icon: '🍽️' },
];


// Get Available Rewards
router.get('/', authenticateToken, async (req, res) => {
  try {
    res.json(availableRewards);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// Redeem Reward
router.post('/redeem', authenticateToken, async (req, res) => {
  try {
    const { rewardId } = req.body;
    const userId = req.user.id;

    // 1. Find the reward
    const reward = availableRewards.find(r => r.id === parseInt(rewardId));
    if (!reward) {
      return res.status(404).json({ error: 'Reward not found' });
    }

    // 2. Get user's current points
    const userResult = await pool.query('SELECT current_points FROM users WHERE id = $1', [userId]);
    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const currentPoints = userResult.rows[0].current_points || 0;

    // 3. Check if user has enough points
    if (currentPoints < reward.points) {
      return res.status(400).json({ error: `Not enough points! You need ${reward.points} points to redeem this.` });
    }

    // 4. Deduct points
    await pool.query(
      'UPDATE users SET current_points = current_points - $1 WHERE id = $2',
      [reward.points, userId]
    );

    // 5. (Optional) Log redemption transaction in a table
    // For now, returning success
    res.json({ message: 'Reward redeemed successfully!' });
  } catch (error) {
    console.error('Redeem error:', error);
    res.status(500).json({ error: 'Failed to redeem reward' });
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
