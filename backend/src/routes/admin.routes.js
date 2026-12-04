const express = require('express');
const router = express.Router();
const { authenticateToken, adminOnly } = require('../middleware/auth.middleware');
const pool = require('../config/database');
const logger = require('../utils/logger');

router.get('/collections/pending', authenticateToken, adminOnly, async (req, res) => {
  const client = await pool.connect();
  if (pool.isMock()) {
    client.release();
    return res.status(503).json({ error: 'Collection review requires a configured PostgreSQL database.' });
  }

  try {
    const result = await client.query(
      `SELECT c.id, c.user_id, c.plastic_type, c.weight_kg, c.city, c.submitted_at,
              u.first_name, u.last_name, u.email
       FROM collection_submissions c
       JOIN users u ON u.id = c.user_id
       WHERE c.status = 'pending'
       ORDER BY c.submitted_at ASC
       LIMIT 100`
    );
    res.json(result.rows);
  } catch (error) {
    logger.error('Failed to fetch pending collection reviews:', error);
    res.status(500).json({ error: 'Failed to fetch pending collection reviews.' });
  } finally {
    client.release();
  }
});

// Get All Users
router.get('/users', authenticateToken, adminOnly, async (req, res) => {
  try {
    res.json({ message: 'Get all users' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Block/Unblock User
router.post('/users/:userId/block', authenticateToken, adminOnly, async (req, res) => {
  try {
    res.json({ message: 'Block user' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Approve Recycling Center
router.post('/centers/:centerId/approve', authenticateToken, adminOnly, async (req, res) => {
  try {
    res.json({ message: 'Approve recycling center' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get Fraud Reports
router.get('/fraud-reports', authenticateToken, adminOnly, async (req, res) => {
  try {
    res.json({ message: 'Get fraud reports' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Flag Submission as Fraud
router.post('/submissions/:submissionId/flag-fraud', authenticateToken, adminOnly, async (req, res) => {
  try {
    res.json({ message: 'Flag submission as fraud' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Configure Reward Rules
router.put('/reward-rules', authenticateToken, adminOnly, async (req, res) => {
  try {
    res.json({ message: 'Configure reward rules' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Launch Campaign
router.post('/campaigns', authenticateToken, adminOnly, async (req, res) => {
  try {
    res.json({ message: 'Launch campaign' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get Dashboard Analytics
router.get('/analytics', authenticateToken, adminOnly, async (req, res) => {
  try {
    res.json({ message: 'Get admin dashboard analytics' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
