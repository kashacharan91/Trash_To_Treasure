const express = require('express');
const router = express.Router();
const { authenticateToken, adminOnly } = require('../middleware/auth.middleware');
const pool = require('../config/database');
const logger = require('../utils/logger');
const { v4: uuidv4 } = require('uuid');
const { awardCollectionPoints } = require('../services/collection-approval.service');

// Submit Plastic
router.post('/submit', authenticateToken, async (req, res) => {
  const body = req.body || {};
  const weight = Number(body.weight);
  const plasticType = typeof body.plastic_type === 'string'
    ? body.plastic_type.toUpperCase()
    : '';
  const city = typeof body.location === 'string' ? body.location.trim() : '';

  if (!Number.isFinite(weight) || weight <= 0 || weight > 1000) {
    return res.status(400).json({ error: 'Weight must be greater than 0 and no more than 1000 kg.' });
  }
  if (!['PET', 'HDPE', 'PVC', 'LDPE', 'PP', 'PS', 'MIXED'].includes(plasticType)) {
    return res.status(400).json({ error: 'Choose a supported plastic type.' });
  }
  if (!city || city.length > 100) {
    return res.status(400).json({ error: 'Provide a collection city of up to 100 characters.' });
  }
  const client = await pool.connect();
  if (pool.isMock()) {
    client.release();
    return res.status(503).json({
      error: 'Collection submissions require PostgreSQL so verification and rewards can be stored safely.',
    });
  }

  let transactionStarted = false;
  try {
    await client.query('BEGIN');
    transactionStarted = true;

    const submissionId = uuidv4();
    const submissionResult = await client.query(
      `INSERT INTO collection_submissions
       (id, user_id, plastic_type, weight_kg, city, status, reviewed_at, reviewed_by, review_notes)
       VALUES ($1, $2, $3, $4, $5, 'verified', NOW(), NULL, $6)
       RETURNING id, user_id, plastic_type, weight_kg`,
      [
        submissionId,
        req.user.id,
        plasticType,
        weight,
        city,
        'Automatically approved on submission; weight and plastic type are self-reported.',
      ]
    );
    const submission = submissionResult.rows[0];
    const { pointsAwarded, unlockedBadges } = await awardCollectionPoints(client, submission);

    await client.query('COMMIT');
    transactionStarted = false;

    res.status(201).json({
      message: `Collection auto-approved. ${pointsAwarded} points awarded based on your self-reported weight.`,
      submissionId,
      status: 'verified',
      pointsAwarded,
      unlockedBadges,
    });
  } catch (error) {
    if (transactionStarted) {
      try {
        await client.query('ROLLBACK');
      } catch (rollbackError) {
        logger.error('Failed to roll back collection submission:', rollbackError);
      }
    }

    if (error.code === '23503') {
      return res.status(401).json({
        error: 'Your account is not registered in PostgreSQL. Please sign up again before submitting a collection.',
      });
    }

    logger.error('Error submitting plastic collection:', error);
    res.status(500).json({ error: 'Failed to save collection submission.' });
  } finally {
    client.release();
  }
});

router.post('/:submissionId/review', authenticateToken, adminOnly, async (req, res) => {
  const { submissionId } = req.params;
  const { status, notes } = req.body || {};
  if (!['verified', 'rejected'].includes(status)) {
    return res.status(400).json({ error: 'Review status must be verified or rejected.' });
  }
  const client = await pool.connect();
  if (pool.isMock()) {
    client.release();
    return res.status(503).json({ error: 'Collection reviews require a configured PostgreSQL database.' });
  }

  let transactionStarted = false;
  try {
    await client.query('BEGIN');
    transactionStarted = true;

    const submissionResult = await client.query(
      `SELECT id, user_id, plastic_type, weight_kg, status
       FROM collection_submissions WHERE id = $1 FOR UPDATE`,
      [submissionId]
    );
    if (submissionResult.rows.length === 0) {
      await client.query('ROLLBACK');
      transactionStarted = false;
      return res.status(404).json({ error: 'Collection submission not found.' });
    }

    const submission = submissionResult.rows[0];
    if (submission.status !== 'pending') {
      await client.query('ROLLBACK');
      transactionStarted = false;
      return res.status(409).json({ error: 'This collection has already been reviewed.' });
    }

    await client.query(
      `UPDATE collection_submissions
       SET status = $1, reviewed_at = NOW(), reviewed_by = $2, review_notes = $3
       WHERE id = $4`,
      [status, req.user.id, typeof notes === 'string' ? notes.slice(0, 1000) : null, submissionId]
    );

    let pointsAwarded = 0;
    let unlockedBadges = [];
    if (status === 'verified') {
      ({ pointsAwarded, unlockedBadges } = await awardCollectionPoints(client, submission));
    }

    await client.query('COMMIT');
    transactionStarted = false;
    res.json({ submissionId, status, pointsAwarded, unlockedBadges });
  } catch (error) {
    if (transactionStarted) {
      try {
        await client.query('ROLLBACK');
      } catch (rollbackError) {
        logger.error('Failed to roll back collection review:', rollbackError);
      }
    }
    logger.error('Failed to review collection:', error);
    res.status(500).json({ error: 'Failed to review collection submission.' });
  } finally {
    client.release();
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

module.exports = router;