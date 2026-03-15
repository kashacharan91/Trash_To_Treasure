const express = require('express');
const router = express.Router();
const { authenticateToken, centerRole } = require('../middleware/auth.middleware');

// Register Recycling Center
router.post('/register', authenticateToken, async (req, res) => {
  try {
    res.json({ message: 'Register recycling center' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get Center Details
router.get('/:centerId', authenticateToken, async (req, res) => {
  try {
    res.json({ message: 'Get center details' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Verify Submission (Center)
router.post('/:centerId/verify', authenticateToken, centerRole, async (req, res) => {
  try {
    res.json({ message: 'Verify plastic submission' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Center Dashboard Analytics
router.get('/:centerId/analytics', authenticateToken, centerRole, async (req, res) => {
  try {
    res.json({ message: 'Get center analytics' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Generate Payout Report
router.get('/:centerId/payout-report', authenticateToken, centerRole, async (req, res) => {
  try {
    res.json({ message: 'Generate payout report' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
