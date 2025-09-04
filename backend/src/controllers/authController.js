const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { validationResult } = require('express-validator');
const { prisma } = require('../config/database');
const { cache } = require('../config/redis');
const { sendEmail } = require('../services/emailService');
const { sendSMS } = require('../services/smsService');
const logger = require('../utils/logger');

// Generate JWT tokens
const generateTokens = (userId, email) => {
  const accessToken = jwt.sign(
    { userId, email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '15m' }
  );

  const refreshToken = jwt.sign(
    { userId, email },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' }
  );

  return { accessToken, refreshToken };
};

// Store refresh token in Redis with expiry
const storeRefreshToken = async (userId, refreshToken) => {
  const key = `refresh_token:${userId}`;
  await cache.set(key, refreshToken, 7 * 24 * 60 * 60); // 7 days
};

// Invalidate refresh token
const invalidateRefreshToken = async (userId) => {
  const key = `refresh_token:${userId}`;
  await cache.del(key);
};

// Generate email verification token
const generateEmailVerificationToken = () => {
  return crypto.randomBytes(32).toString('hex');
};

// Generate password reset token
const generatePasswordResetToken = () => {
  return crypto.randomBytes(32).toString('hex');
};

// Generate 2FA secret
const generate2FASecret = () => {
  return crypto.randomBytes(20).toString('hex');
};

// User registration
const register = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const {
      email,
      password,
      firstName,
      lastName,
      phone,
      dateOfBirth,
      gender,
      defaultLocation,
      cuisinePreferences,
      priceRangePreference,
      dietaryRestrictions
    } = req.body;

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'User with this email already exists'
      });
    }

    // Hash password
    const saltRounds = parseInt(process.env.BCRYPT_ROUNDS) || 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Generate email verification token
    const emailVerificationToken = generateEmailVerificationToken();

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        firstName,
        lastName,
        phone,
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
        gender,
        defaultLocation: defaultLocation ? JSON.parse(defaultLocation) : null,
        cuisinePreferences: cuisinePreferences || [],
        priceRangePreference: priceRangePreference || ['$', '$$'],
        dietaryRestrictions: dietaryRestrictions || [],
        emailVerificationToken
      }
    });

    // Generate tokens
    const { accessToken, refreshToken } = generateTokens(user.id, user.email);

    // Store refresh token
    await storeRefreshToken(user.id, refreshToken);

    // Send verification email
    try {
      await sendEmail({
        to: user.email,
        subject: 'Welcome to FoodiDeals - Verify Your Email',
        template: 'emailVerification',
        data: {
          firstName: user.firstName,
          verificationLink: `${process.env.FRONTEND_URL}/verify-email?token=${emailVerificationToken}`
        }
      });
    } catch (emailError) {
      logger.error('Failed to send verification email:', emailError);
      // Don't fail registration if email fails
    }

    // Send welcome SMS if phone provided
    if (phone && process.env.ENABLE_SMS_NOTIFICATIONS === 'true') {
      try {
        await sendSMS({
          to: phone,
          message: `Welcome to FoodiDeals! Verify your email to start earning points and discovering amazing deals.`
        });
      } catch (smsError) {
        logger.error('Failed to send welcome SMS:', smsError);
      }
    }

    // Log registration event
    await prisma.auditLog.create({
      data: {
        entityType: 'USER',
        entityId: user.id,
        action: 'CREATE',
        performedBy: 'SYSTEM',
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
        metadata: {
          registrationMethod: 'email',
          hasPhone: !!phone
        }
      }
    });

    // Remove sensitive data from response
    const { password: _, emailVerificationToken: __, ...userResponse } = user;

    res.status(201).json({
      success: true,
      message: 'User registered successfully. Please check your email to verify your account.',
      data: {
        user: userResponse,
        tokens: {
          accessToken,
          refreshToken
        }
      }
    });

  } catch (error) {
    logger.error('User registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// User login
const login = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { email, password } = req.body;

    // Find user
    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check if user is active
    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated. Please contact support.'
      });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check if email is verified
    if (!user.emailVerified) {
      return res.status(401).json({
        success: false,
        message: 'Please verify your email before logging in'
      });
    }

    // Generate new tokens
    const { accessToken, refreshToken } = generateTokens(user.id, user.email);

    // Store refresh token
    await storeRefreshToken(user.id, refreshToken);

    // Update last active date
    await prisma.user.update({
      where: { id: user.id },
      data: { lastActiveDate: new Date() }
    });

    // Log login event
    await prisma.auditLog.create({
      data: {
        entityType: 'USER',
        entityId: user.id,
        action: 'LOGIN',
        performedBy: user.id,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
        metadata: {
          loginMethod: 'email',
          timestamp: new Date().toISOString()
        }
      }
    });

    // Remove sensitive data from response
    const { password: _, emailVerificationToken: __, ...userResponse } = user;

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: userResponse,
        tokens: {
          accessToken,
          refreshToken
        }
      }
    });

  } catch (error) {
    logger.error('User login error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Email verification
const verifyEmail = async (req, res) => {
  try {
    const { token } = req.params;

    // Find user with this token
    const user = await prisma.user.findFirst({
      where: { emailVerificationToken: token }
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired verification token'
      });
    }

    // Update user
    await prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerified: true,
        emailVerificationToken: null
      }
    });

    // Send confirmation email
    try {
      await sendEmail({
        to: user.email,
        subject: 'Email Verified Successfully - FoodiDeals',
        template: 'emailVerified',
        data: {
          firstName: user.firstName
        }
      });
    } catch (emailError) {
      logger.error('Failed to send confirmation email:', emailError);
    }

    // Log verification event
    await prisma.auditLog.create({
      data: {
        entityType: 'USER',
        entityId: user.id,
        action: 'EMAIL_VERIFIED',
        performedBy: user.id,
        metadata: {
          verificationMethod: 'email',
          timestamp: new Date().toISOString()
        }
      }
    });

    res.status(200).json({
      success: true,
      message: 'Email verified successfully. You can now log in to your account.'
    });

  } catch (error) {
    logger.error('Email verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Forgot password
const forgotPassword = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { email } = req.body;

    // Find user
    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      // Don't reveal if user exists or not
      return res.status(200).json({
        success: true,
        message: 'If an account with that email exists, a password reset link has been sent.'
      });
    }

    // Generate reset token
    const resetToken = generatePasswordResetToken();
    const resetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    // Store reset token in Redis
    const resetKey = `password_reset:${resetToken}`;
    await cache.set(resetKey, user.id, 3600); // 1 hour TTL

    // Send reset email
    try {
      await sendEmail({
        to: user.email,
        subject: 'Password Reset Request - FoodiDeals',
        template: 'passwordReset',
        data: {
          firstName: user.firstName,
          resetLink: `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`
        }
      });
    } catch (emailError) {
      logger.error('Failed to send password reset email:', emailError);
      return res.status(500).json({
        success: false,
        message: 'Failed to send password reset email'
      });
    }

    // Log password reset request
    await prisma.auditLog.create({
      data: {
        entityType: 'USER',
        entityId: user.id,
        action: 'PASSWORD_RESET_REQUESTED',
        performedBy: 'SYSTEM',
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
        metadata: {
          resetTokenExpiry: resetTokenExpiry.toISOString()
        }
      }
    });

    res.status(200).json({
      success: true,
      message: 'If an account with that email exists, a password reset link has been sent.'
    });

  } catch (error) {
    logger.error('Forgot password error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Reset password
const resetPassword = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { token, newPassword } = req.body;

    // Get user ID from reset token
    const resetKey = `password_reset:${token}`;
    const userId = await cache.get(resetKey);

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired reset token'
      });
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'User not found'
      });
    }

    // Hash new password
    const saltRounds = parseInt(process.env.BCRYPT_ROUNDS) || 12;
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

    // Update password
    await prisma.user.update({
      where: { id: user.id },
      data: { password: hashedPassword }
    });

    // Delete reset token
    await cache.del(resetKey);

    // Invalidate all existing refresh tokens
    await invalidateRefreshToken(user.id);

    // Send confirmation email
    try {
      await sendEmail({
        to: user.email,
        subject: 'Password Changed Successfully - FoodiDeals',
        template: 'passwordChanged',
        data: {
          firstName: user.firstName,
          timestamp: new Date().toISOString()
        }
      });
    } catch (emailError) {
      logger.error('Failed to send password change confirmation email:', emailError);
    }

    // Log password change
    await prisma.auditLog.create({
      data: {
        entityType: 'USER',
        entityId: user.id,
        action: 'PASSWORD_CHANGED',
        performedBy: user.id,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
        metadata: {
          changeMethod: 'reset_token',
          timestamp: new Date().toISOString()
        }
      }
    });

    res.status(200).json({
      success: true,
      message: 'Password reset successfully. You can now log in with your new password.'
    });

  } catch (error) {
    logger.error('Reset password error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Refresh token
const refreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        message: 'Refresh token is required'
      });
    }

    // Verify refresh token
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);

    // Check if token exists in Redis
    const storedToken = await cache.get(`refresh_token:${decoded.userId}`);
    if (!storedToken || storedToken !== refreshToken) {
      return res.status(401).json({
        success: false,
        message: 'Invalid refresh token'
      });
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId }
    });

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'User not found or inactive'
      });
    }

    // Generate new tokens
    const newTokens = generateTokens(user.id, user.email);

    // Store new refresh token
    await storeRefreshToken(user.id, newTokens.refreshToken);

    // Invalidate old refresh token
    await invalidateRefreshToken(user.id);

    res.status(200).json({
      success: true,
      message: 'Token refreshed successfully',
      data: {
        tokens: newTokens
      }
    });

  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid refresh token'
      });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Refresh token expired'
      });
    }

    logger.error('Token refresh error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Logout
const logout = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    const userId = req.user?.id;

    if (refreshToken && userId) {
      // Invalidate refresh token
      await invalidateRefreshToken(userId);
    }

    // Log logout event
    if (userId) {
      await prisma.auditLog.create({
        data: {
          entityType: 'USER',
          entityId: userId,
          action: 'LOGOUT',
          performedBy: userId,
          ipAddress: req.ip,
          userAgent: req.get('User-Agent'),
          metadata: {
            logoutMethod: 'manual',
            timestamp: new Date().toISOString()
          }
        }
      });
    }

    res.status(200).json({
      success: true,
      message: 'Logged out successfully'
    });

  } catch (error) {
    logger.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Google OAuth
const googleAuth = async (req, res) => {
  try {
    const { idToken } = req.body;

    // Verify Google ID token (in production, use Google's library)
    // For now, we'll assume the token is valid and contains user info
    const googleUser = req.body; // This should contain user info from Google

    // Find or create user
    let user = await prisma.user.findUnique({
      where: { googleId: googleUser.sub }
    });

    if (!user) {
      // Create new user
      user = await prisma.user.create({
        data: {
          email: googleUser.email,
          googleId: googleUser.sub,
          firstName: googleUser.given_name,
          lastName: googleUser.family_name,
          emailVerified: true, // Google accounts are pre-verified
          avatar: googleUser.picture
        }
      });

      // Send welcome email
      try {
        await sendEmail({
          to: user.email,
          subject: 'Welcome to FoodiDeals - Google Sign In',
          template: 'googleWelcome',
          data: {
            firstName: user.firstName
          }
        });
      } catch (emailError) {
        logger.error('Failed to send Google welcome email:', emailError);
      }
    }

    // Generate tokens
    const { accessToken, refreshToken } = generateTokens(user.id, user.email);

    // Store refresh token
    await storeRefreshToken(user.id, refreshToken);

    // Update last active date
    await prisma.user.update({
      where: { id: user.id },
      data: { lastActiveDate: new Date() }
    });

    // Log login event
    await prisma.auditLog.create({
      data: {
        entityType: 'USER',
        entityId: user.id,
        action: 'LOGIN',
        performedBy: user.id,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
        metadata: {
          loginMethod: 'google_oauth',
          timestamp: new Date().toISOString()
        }
      }
    });

    // Remove sensitive data from response
    const { password: _, emailVerificationToken: __, ...userResponse } = user;

    res.status(200).json({
      success: true,
      message: 'Google authentication successful',
      data: {
        user: userResponse,
        tokens: {
          accessToken,
          refreshToken
        }
      }
    });

  } catch (error) {
    logger.error('Google auth error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Get current user
const getCurrentUser = async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        achievements: {
          include: {
            achievement: true
          }
        },
        _count: {
          select: {
            offerRedemptions: true,
            reviews: true,
            checkIns: true
          }
        }
      }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Remove sensitive data
    const { password: _, emailVerificationToken: __, ...userResponse } = user;

    res.status(200).json({
      success: true,
      data: {
        user: userResponse
      }
    });

  } catch (error) {
    logger.error('Get current user error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

module.exports = {
  register,
  login,
  verifyEmail,
  forgotPassword,
  resetPassword,
  refreshToken,
  logout,
  googleAuth,
  getCurrentUser
};

