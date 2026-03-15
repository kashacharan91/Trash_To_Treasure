const jwt = require('jsonwebtoken');
const logger = require('./logger');

class AuthUtils {
  // Generate JWT Token
  static generateToken(payload, expiresIn = process.env.JWT_EXPIRY || '7d') {
    try {
      return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn });
    } catch (error) {
      logger.error('Error generating token:', error);
      throw new Error('Token generation failed');
    }
  }

  // Generate Refresh Token
  static generateRefreshToken(payload) {
    try {
      return jwt.sign(payload, process.env.REFRESH_TOKEN_SECRET, {
        expiresIn: process.env.REFRESH_TOKEN_EXPIRY || '30d'
      });
    } catch (error) {
      logger.error('Error generating refresh token:', error);
      throw new Error('Refresh token generation failed');
    }
  }

  // Verify Token
  static verifyToken(token) {
    try {
      return jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      logger.error('Token verification failed:', error.message);
      throw new Error('Invalid or expired token');
    }
  }

  // Verify Refresh Token
  static verifyRefreshToken(token) {
    try {
      return jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
    } catch (error) {
      logger.error('Refresh token verification failed:', error.message);
      throw new Error('Invalid or expired refresh token');
    }
  }

  // Decode Token (without verification)
  static decodeToken(token) {
    try {
      return jwt.decode(token);
    } catch (error) {
      logger.error('Token decode failed:', error);
      return null;
    }
  }

  // Create Auth Response
  static createAuthResponse(user, token, refreshToken) {
    return {
      token,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        phone_number: user.phone_number,
        first_name: user.first_name,
        last_name: user.last_name,
        role: user.role,
        profile_image_url: user.profile_image_url,
        city: user.city,
        current_points: user.current_points,
      }
    };
  }
}

module.exports = AuthUtils;
