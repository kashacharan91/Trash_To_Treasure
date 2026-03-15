const bcrypt = require('bcryptjs');
const uuid = require('uuid');
const pool = require('../config/database');
const redis = require('../config/redis');
const AuthUtils = require('../utils/auth.utils');
const logger = require('../utils/logger');
const Twilio = require('twilio');
const nodemailer = require('nodemailer');

let twilioClient;
try {
  if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_ACCOUNT_SID.startsWith('AC')) {
    twilioClient = Twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  } else {
    logger.warn('Twilio Account SID is invalid or missing. SMS features will be disabled.');
  }
} catch (error) {
  logger.error('Failed to initialize Twilio client:', error.message);
}

// Email transporter
const transporter = nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

class AuthController {
  // Sign Up
  static async signup(req, res) {
    logger.info('Signup request received:', req.body);
    let client;
    try {
      client = await pool.connect();
      const { email, phone_number, password, first_name, last_name, city, latitude, longitude } = req.body;

      if (!email || !password || !phone_number) {
        return res.status(400).json({ error: 'Email, password and phone number are required' });
      }

      // Check if user exists
      logger.info('Checking if user exists:', email);
      const existingUser = await client.query(
        'SELECT id FROM users WHERE email = $1 OR phone_number = $2',
        [email, phone_number]
      );

      if (existingUser.rows.length > 0) {
        logger.info('User already exists:', email);
        return res.status(400).json({ error: 'User already exists' });
      }

      // Hash password
      logger.info('Hashing password...');
      const hashedPassword = await bcrypt.hash(password, 10);
      const userId = uuid.v4();

      // Create user
      logger.info('Inserting user into database:', userId);
      const result = await client.query(
        `INSERT INTO users (id, email, phone_number, password_hash, first_name, last_name, city, latitude, longitude, role, is_verified)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
         RETURNING id, email, phone_number, first_name, last_name, role, current_points`,
        [userId, email, phone_number, hashedPassword, first_name, last_name, city, latitude || 0, longitude || 0, 'user', false]
      );

      const user = result.rows[0];
      logger.info('Generating tokens for user:', user.id);
      const token = AuthUtils.generateToken({ id: user.id, email: user.email, role: user.role });
      const refreshToken = AuthUtils.generateRefreshToken({ id: user.id });

      logger.info(`User signup successful: ${user.id}`);

      res.status(201).json({
        message: 'User created successfully',
        ...AuthUtils.createAuthResponse(user, token, refreshToken)
      });
    } catch (error) {
      logger.error('Signup error details:', {
        message: error.message,
        stack: error.stack,
        body: req.body
      });
      res.status(500).json({ error: 'Sign up failed: ' + error.message });
    } finally {
      if (client) client.release();
    }
  }

  // Send OTP
  static async sendOTP(req, res) {
    try {
      const { phone_number } = req.body;
      const otp = Math.floor(100000 + Math.random() * 900000).toString();

      // Store OTP in Redis with expiry (5 minutes)
      await redis.setex(`otp:${phone_number}`, 300, otp);

      // Send OTP via Twilio
      if (process.env.NODE_ENV === 'production') {
        await twilioClient.messages.create({
          body: `Your plastic collection verification code is: ${otp}`,
          from: process.env.TWILIO_PHONE_NUMBER,
          to: `+91${phone_number}`
        });
      } else {
        logger.info(`OTP for ${phone_number}: ${otp}`);
      }

      res.json({ message: 'OTP sent successfully' });
    } catch (error) {
      logger.error('Send OTP error:', error);
      res.status(500).json({ error: 'Failed to send OTP' });
    }
  }

  // Verify OTP
  static async verifyOTP(req, res) {
    const client = await pool.connect();
    try {
      const { phone_number, otp } = req.body;

      // Verify OTP from Redis
      const storedOTP = await redis.get(`otp:${phone_number}`);
      if (!storedOTP || storedOTP !== otp) {
        return res.status(400).json({ error: 'Invalid OTP' });
      }

      // Check if user exists
      const userResult = await client.query(
        'SELECT * FROM users WHERE phone_number = $1',
        [phone_number]
      );

      let user;
      if (userResult.rows.length === 0) {
        // Create new user if doesn't exist
        const userId = uuid.v4();
        const result = await client.query(
          `INSERT INTO users (id, phone_number, role, is_verified)
           VALUES ($1, $2, $3, $4)
           RETURNING id, phone_number, role`,
          [userId, phone_number, 'user', true]
        );
        user = result.rows[0];
      } else {
        user = userResult.rows[0];
        // Update verification status
        await client.query(
          'UPDATE users SET is_verified = TRUE WHERE id = $1',
          [user.id]
        );
      }

      // Delete used OTP
      await redis.del(`otp:${phone_number}`);

      const token = AuthUtils.generateToken({ id: user.id, phone_number: user.phone_number, role: user.role });
      const refreshToken = AuthUtils.generateRefreshToken({ id: user.id });

      res.json({
        message: 'OTP verified successfully',
        ...AuthUtils.createAuthResponse(user, token, refreshToken)
      });
    } catch (error) {
      logger.error('Verify OTP error:', error);
      res.status(500).json({ error: 'OTP verification failed' });
    } finally {
      client.release();
    }
  }

  // Login
  static async login(req, res) {
    const client = await pool.connect();
    try {
      const { email, phone_number, password } = req.body;

      if (!password) {
        return res.status(400).json({ error: 'Password is required' });
      }

      // Find user
      const result = await client.query(
        'SELECT * FROM users WHERE email = $1 OR phone_number = $2',
        [email, phone_number]
      );

      if (result.rows.length === 0) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const user = result.rows[0];

      // Check password
      const passwordMatch = await bcrypt.compare(password, user.password_hash);
      if (!passwordMatch) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      // Update last login
      await client.query(
        'UPDATE users SET last_login_at = NOW() WHERE id = $1',
        [user.id]
      );

      const token = AuthUtils.generateToken({ id: user.id, email: user.email, role: user.role });
      const refreshToken = AuthUtils.generateRefreshToken({ id: user.id });

      logger.info(`User login: ${user.id}`);

      res.json({
        message: 'Login successful',
        ...AuthUtils.createAuthResponse(user, token, refreshToken)
      });
    } catch (error) {
      logger.error('Login error:', error);
      res.status(500).json({ error: 'Login failed' });
    } finally {
      client.release();
    }
  }

  // Refresh Token
  static async refreshToken(req, res) {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        return res.status(400).json({ error: 'Refresh token is required' });
      }

      const decoded = AuthUtils.verifyRefreshToken(refreshToken);
      const client = await pool.connect();
      const result = await client.query(
        'SELECT id, email, phone_number, role FROM users WHERE id = $1',
        [decoded.id]
      );
      client.release();

      if (result.rows.length === 0) {
        return res.status(401).json({ error: 'User not found' });
      }

      const user = result.rows[0];
      const newToken = AuthUtils.generateToken({ id: user.id, email: user.email, role: user.role });
      const newRefreshToken = AuthUtils.generateRefreshToken({ id: user.id });

      res.json({
        token: newToken,
        refreshToken: newRefreshToken
      });
    } catch (error) {
      logger.error('Refresh token error:', error);
      res.status(403).json({ error: 'Invalid refresh token' });
    }
  }

  // Google OAuth
  static async googleAuth(req, res) {
    const client = await pool.connect();
    try {
      const { googleId, email, firstName, lastName, profileImage } = req.body;

      let user;
      const result = await client.query(
        'SELECT * FROM users WHERE google_id = $1 OR email = $2',
        [googleId, email]
      );

      if (result.rows.length > 0) {
        user = result.rows[0];
      } else {
        // Create new user
        const userId = uuid.v4();
        const createResult = await client.query(
          `INSERT INTO users (id, google_id, email, first_name, last_name, profile_image_url, role, is_verified)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
           RETURNING id, email, first_name, last_name, role, current_points`,
          [userId, googleId, email, firstName, lastName, profileImage, 'user', true]
        );
        user = createResult.rows[0];
      }

      const token = AuthUtils.generateToken({ id: user.id, email: user.email, role: user.role });
      const refreshToken = AuthUtils.generateRefreshToken({ id: user.id });

      res.json({
        message: 'Google authentication successful',
        ...AuthUtils.createAuthResponse(user, token, refreshToken)
      });
    } catch (error) {
      logger.error('Google auth error:', error);
      res.status(500).json({ error: 'Google authentication failed' });
    } finally {
      client.release();
    }
  }

  // Logout
  static async logout(req, res) {
    try {
      // In a real app, you might add the token to a blacklist in Redis
      res.json({ message: 'Logout successful' });
    } catch (error) {
      logger.error('Logout error:', error);
      res.status(500).json({ error: 'Logout failed' });
    }
  }

  // Verify Email
  static async verifyEmail(req, res) {
    try {
      const { token } = req.params;
      const userId = await redis.get(`email-verify:${token}`);

      if (!userId) {
        return res.status(400).json({ error: 'Invalid or expired verification link' });
      }

      const client = await pool.connect();
      await client.query(
        'UPDATE users SET is_verified = TRUE WHERE id = $1',
        [userId]
      );
      client.release();

      await redis.del(`email-verify:${token}`);

      res.json({ message: 'Email verified successfully' });
    } catch (error) {
      logger.error('Email verification error:', error);
      res.status(500).json({ error: 'Email verification failed' });
    }
  }

  // Forgot Password
  static async forgotPassword(req, res) {
    try {
      const { email } = req.body;
      const client = await pool.connect();

      const result = await client.query(
        'SELECT id FROM users WHERE email = $1',
        [email]
      );
      client.release();

      if (result.rows.length === 0) {
        return res.json({ message: 'If email exists, password reset link will be sent' });
      }

      const userId = result.rows[0].id;
      const resetToken = uuid.v4();

      // Store reset token in Redis (valid for 1 hour)
      await redis.setex(`password-reset:${resetToken}`, 3600, userId);

      // Send reset link via email
      const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
      await transporter.sendMail({
        to: email,
        subject: 'Password Reset Request',
        html: `Click this link to reset your password: <a href='${resetUrl}'>Reset Password</a>`
      });

      res.json({ message: 'Password reset link sent to email' });
    } catch (error) {
      logger.error('Forgot password error:', error);
      res.status(500).json({ error: 'Failed to send reset link' });
    }
  }

  // Reset Password
  static async resetPassword(req, res) {
    try {
      const { token, password } = req.body;
      const userId = await redis.get(`password-reset:${token}`);

      if (!userId) {
        return res.status(400).json({ error: 'Invalid or expired reset link' });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const client = await pool.connect();

      await client.query(
        'UPDATE users SET password_hash = $1 WHERE id = $2',
        [hashedPassword, userId]
      );
      client.release();

      await redis.del(`password-reset:${token}`);

      res.json({ message: 'Password reset successful' });
    } catch (error) {
      logger.error('Reset password error:', error);
      res.status(500).json({ error: 'Password reset failed' });
    }
  }
}

module.exports = AuthController;
