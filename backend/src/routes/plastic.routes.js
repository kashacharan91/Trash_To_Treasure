const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth.middleware');
const pool = require('../config/database');

// Submit Plastic
router.post('/submit', authenticateToken, async (req, res) => {
  try {
    const { weight, plastic_type, location } = req.body;
    const userId = req.user.id;
    const pointsEarned = Math.round(weight * 10);

    // 1. Update User Points and Stats
    await pool.query(
      `UPDATE users 
       SET current_points = current_points + $1, 
           total_points_earned = total_points_earned + $1,
           total_plastic_kg = total_plastic_kg + $2,
           submissions_count = submissions_count + 1
       WHERE id = $3`,
      [pointsEarned, weight, userId]
    );

    // 2. Log Transaction
    await pool.query(
      'INSERT INTO transactions (user_id, points_transacted, transaction_type, reference_type, description) VALUES ($1, $2, $3, $4, $5)',
      [userId, pointsEarned, 'credit', 'collection', `Collected ${weight}kg of ${plastic_type}`]
    );

    // 3. Update Impact Metrics (Mock simplified calculation)
    const co2Saved = weight * 2.5;
    const energySaved = weight * 0.1;
    const treesSaved = weight * 0.001;
    const waterSaved = weight * 2000;

    await pool.query(
      `INSERT INTO impact_metrics 
       (user_id, total_plastic_kg, co2_saved_kg, energy_saved_kwh, trees_saved, water_saved_liters) 
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (user_id) DO UPDATE SET 
       total_plastic_kg = impact_metrics.total_plastic_kg + $2,
       co2_saved_kg = impact_metrics.co2_saved_kg + $3,
       energy_saved_kwh = impact_metrics.energy_saved_kwh + $4,
       trees_saved = impact_metrics.trees_saved + $5,
       water_saved_liters = impact_metrics.water_saved_liters + $6`,
      [userId, weight, co2Saved, energySaved, treesSaved, waterSaved]
    );

    res.json({ 
      message: 'Collection logged successfully!',
      pointsEarned,
      submissionId: 'sub_' + Date.now()
    });
  } catch (error) {
    console.error('Error submitting plastic:', error);
    res.status(500).json({ error: `${error.message} \n ${error.stack}` });
  }
});


// Get Submission History
router.get('/history/:userId', authenticateToken, async (req, res) => {
  try {
    res.json({ message: 'Get submission history' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get Submission Details
router.get('/:submissionId', authenticateToken, async (req, res) => {
  try {
    res.json({ message: 'Get submission details' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Nearby Centers
router.get('/nearby-centers', authenticateToken, async (req, res) => {
  try {
    res.json({ message: 'Get nearby recycling centers' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;