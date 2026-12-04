const pool = require('../config/database');
const logger = require('../utils/logger');
const crypto = require('crypto');

class UserController {
  // Get User Profile
  static async getProfile(req, res) {
    const client = await pool.connect();
    try {
      const { userId } = req.params;
      
      const result = await client.query(
        `SELECT id, email, phone_number, first_name, last_name, profile_image_url, 
                role, city, state, total_points_earned, current_points, 
                total_plastic_kg, submissions_count, created_at 
         FROM users WHERE id = $1`,
        [userId]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json(result.rows[0]);
    } catch (error) {
      logger.error(`Get profile error for user ${req.params.userId}:`, error);
      res.status(500).json({ error: 'Failed to fetch profile' });
    } finally {
      client.release();
    }
  }

  // Update User Profile
  static async updateProfile(req, res) {
    const client = await pool.connect();
    try {
      const { userId } = req.params;
      const { first_name, last_name, city, state, latitude, longitude } = req.body;

      const result = await client.query(
        `UPDATE users 
         SET first_name = COALESCE($1, first_name),
             last_name = COALESCE($2, last_name),
             city = COALESCE($3, city),
             state = COALESCE($4, state),
             latitude = COALESCE($5, latitude),
             longitude = COALESCE($6, longitude),
             updated_at = NOW()
         WHERE id = $7
         RETURNING id, email, first_name, last_name, city, state`,
        [first_name, last_name, city, state, latitude, longitude, userId]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json({
        message: 'Profile updated successfully',
        user: result.rows[0]
      });
    } catch (error) {
      logger.error(`Update profile error for user ${req.params.userId}:`, error);
      res.status(500).json({ error: 'Failed to update profile' });
    } finally {
      client.release();
    }
  }

  // Get User Wallet & Points
  static async getWallet(req, res) {
    const client = await pool.connect();
    try {
      const { userId } = req.params;
      
      const result = await client.query(
        'SELECT current_points, total_points_earned FROM users WHERE id = $1',
        [userId]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json(result.rows[0]);
    } catch (error) {
      logger.error(`Get wallet error for user ${req.params.userId}:`, error);
      res.status(500).json({ error: 'Failed to fetch wallet info' });
    } finally {
      client.release();
    }
  }

  // Get User Statistics (Impact Metrics)
  static async getStats(req, res) {
    const client = await pool.connect();
    try {
      const { userId } = req.params;
      
      const result = await client.query(
        `SELECT u.current_points,
                COUNT(c.id) FILTER (WHERE c.status = 'verified') AS verified_collections,
                COALESCE(SUM(c.weight_kg) FILTER (WHERE c.status = 'verified'), 0) AS verified_plastic_kg,
                COUNT(c.id) FILTER (WHERE c.status = 'pending') AS pending_collections
         FROM users u
         LEFT JOIN collection_submissions c ON c.user_id = u.id
         WHERE u.id = $1
         GROUP BY u.id`,
        [userId]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json(result.rows[0]);
    } catch (error) {
      logger.error(`Get stats error for user ${req.params.userId}:`, error);
      res.status(500).json({ error: 'Failed to fetch statistics' });
    } finally {
      client.release();
    }
  }

  static async getCertificate(req, res) {
    const client = await pool.connect();
    try {
      const { userId } = req.params;
      const result = await client.query(
        `SELECT u.first_name, u.last_name,
                COUNT(c.id) AS verified_collections,
                COALESCE(SUM(c.weight_kg), 0) AS verified_plastic_kg,
                MAX(c.reviewed_at) AS latest_verification
         FROM users u
         LEFT JOIN collection_submissions c
           ON c.user_id = u.id AND c.status = 'verified'
         WHERE u.id = $1
         GROUP BY u.id`,
        [userId]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'User not found' });
      }

      const user = result.rows[0];
      const verifiedCollections = Number(user.verified_collections) || 0;
      if (!verifiedCollections) {
        return res.status(404).json({ error: 'A certificate is available after your first approved collection report.' });
      }

      const verifiedKg = Number(Number(user.verified_plastic_kg).toFixed(2));
      const certificateHash = crypto
        .createHash('sha256')
        .update(`${userId}:${verifiedCollections}:${verifiedKg}:${user.latest_verification.toISOString()}`)
        .digest('hex')
        .slice(0, 16)
        .toUpperCase();

      res.json({
        certificateId: `TT-${certificateHash}`,
        name: [user.first_name, user.last_name].filter(Boolean).join(' ') || 'Trash To Treasure participant',
        verifiedCollections,
        verifiedPlasticKg: verifiedKg,
        issuedAt: user.latest_verification,
        status: 'Platform-issued achievement based on collection records; reported details and recycling outcomes are not certified or independently verified.',
      });
    } catch (error) {
      logger.error(`Get certificate error for user ${req.params.userId}:`, error);
      res.status(500).json({ error: 'Failed to generate certificate' });
    } finally {
      client.release();
    }
  }

  // Get User Transactions
  static async getTransactions(req, res) {
    const client = await pool.connect();
    try {
      const { userId } = req.params;
      const { limit = 20, offset = 0 } = req.query;

      const result = await client.query(
        `SELECT id, points_transacted, transaction_type, reference_type, description, timestamp
         FROM transactions 
         WHERE user_id = $1
         ORDER BY timestamp DESC
         LIMIT $2 OFFSET $3`,
        [userId, limit, offset]
      );

      res.json(result.rows);
    } catch (error) {
      logger.error(`Get transactions error for user ${req.params.userId}:`, error);
      res.status(500).json({ error: 'Failed to fetch transactions' });
    } finally {
      client.release();
    }
  }

  // Get User Badges
  static async getBadges(req, res) {
    const client = await pool.connect();
    try {
      const { userId } = req.params;

      const result = await client.query(
        'SELECT id, badge_type, badge_name, description, icon_url, earned_at FROM user_badges WHERE user_id = $1',
        [userId]
      );

      res.json(result.rows);
    } catch (error) {
      logger.error(`Get badges error for user ${req.params.userId}:`, error);
      res.status(500).json({ error: 'Failed to fetch badges' });
    } finally {
      client.release();
    }
  }
}

module.exports = UserController;
