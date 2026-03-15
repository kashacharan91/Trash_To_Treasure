const express = require('express');
const router = express.Router();
const { authenticateToken, sponsorRole } = require('../middleware/auth.middleware');

// Get All Campaigns
router.get('/', authenticateToken, async (req, res) => {
  try {
    res.json({ message: 'Get all campaigns' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create Campaign (Sponsor)
router.post('/', authenticateToken, sponsorRole, async (req, res) => {
  try {
    res.json({ message: 'Create campaign' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get Campaign Details
router.get('/:campaignId', authenticateToken, async (req, res) => {
  try {
    res.json({ message: 'Get campaign details' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Join Campaign
router.post('/:campaignId/join', authenticateToken, async (req, res) => {
  try {
    res.json({ message: 'Join campaign' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get Campaign Analytics
router.get('/:campaignId/analytics', authenticateToken, async (req, res) => {
  try {
    res.json({ message: 'Get campaign analytics' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
