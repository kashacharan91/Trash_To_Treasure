const pool = require('../config/database');
const logger = require('../utils/logger');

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
        `SELECT total_plastic_kg, co2_saved_kg, energy_saved_kwh, trees_saved, water_saved_liters
         FROM impact_metrics 
         WHERE user_id = $1
         ORDER BY month_year DESC LIMIT 1`,
        [userId]
      );

      // If no specific metrics in impact_metrics, return from users table
      if (result.rows.length === 0) {
        const userResult = await client.query(
          'SELECT total_plastic_kg, current_points FROM users WHERE id = $1',
          [userId]
        );
        
        if (userResult.rows.length === 0) {
          return res.status(404).json({ error: 'User not found' });
        }

        const user = userResult.rows[0];
        return res.json({
          total_plastic_kg: user.total_plastic_kg,
          co2_saved_kg: user.total_plastic_kg * 2.5,
          energy_saved_kwh: user.total_plastic_kg * 0.1,
          trees_saved: user.total_plastic_kg * 0.001,
          water_saved_liters: user.total_plastic_kg * 2000
        });
      }

      res.json(result.rows[0]);
    } catch (error) {
      logger.error(`Get stats error for user ${req.params.userId}:`, error);
      res.status(500).json({ error: 'Failed to fetch statistics' });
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
