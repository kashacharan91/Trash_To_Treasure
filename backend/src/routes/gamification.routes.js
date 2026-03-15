const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth.middleware');
const pool = require('../config/database');


// Get Leaderboard
router.get('/leaderboard', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT first_name || \' \' || last_name as name, total_points_earned as points, total_plastic_kg as collected FROM users ORDER BY total_points_earned DESC LIMIT 10'
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// Get User Badges
router.get('/badges/:userId', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;
    const result = await pool.query(
      'SELECT id, badge_type, badge_name, description, icon_url, earned_at FROM user_badges WHERE user_id = $1',
      [userId]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// Get Active Challenges
router.get('/challenges', authenticateToken, async (req, res) => {
  try {
    res.json({ message: 'Get active challenges' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get User Challenge Progress
router.get('/challenges/:userId/progress', authenticateToken, async (req, res) => {
  try {
    res.json({ message: 'Get challenge progress' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
