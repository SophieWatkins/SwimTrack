const bcrypt = require('bcryptjs');
const speakeasy = require('speakeasy');
const QRCode = require('qrcode');
const db = require('../config/database');
const AppError = require('../utils/AppError');
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  generateEmailToken,
  generatePasswordResetToken,
} = require('../utils/tokenUtils');
const emailService = require('./emailService');
const { MAX_FAILED_LOGIN_ATTEMPTS, ACCOUNT_LOCK_MINUTES } = require('../utils/constants');

const SALT_ROUNDS = 12;

const register = async ({ first_name, last_name, email, phone_number, password }) => {
  const existing = await db('user').where({ email: email.toLowerCase() }).first();
  if (existing) {
    throw new AppError(
      'An account with this email address already exists.',
      422,
      'EMAIL_ALREADY_EXISTS',
      'email'
    );
  }

  const password_hash = await bcrypt.hash(password, SALT_ROUNDS);

  const [user] = await db('user')
    .insert({
      email: email.toLowerCase(),
      password_hash,
      role: 'parent',
      account_status: 'active',
      email_verified: false,
    })
    .returning('*');

  const [parent] = await db('parent')
    .insert({
      user_id: user.id,
      first_name,
      last_name,
      phone_number,
    })
    .returning('*');

  // Send verification email
  const emailToken = generateEmailToken(user.id);
  await emailService.sendVerificationEmail(email, emailToken);

  return {
    parent_id: parent.id,
    first_name: parent.first_name,
    last_name: parent.last_name,
    email: user.email,
    email_verified: user.email_verified,
    created_at: user.created_at,
  };
};

const login = async ({ email, password }) => {
  const user = await db('user').where({ email: email.toLowerCase() }).first();
  if (!user) {
    throw new AppError(
      'The email address or password you entered is incorrect.',
      401,
      'INVALID_CREDENTIALS'
    );
  }

  // Check account lock
  if (user.account_locked_until && new Date(user.account_locked_until) > new Date()) {
    throw new AppError(
      `Your account has been temporarily locked due to multiple failed login attempts. Please try again in ${ACCOUNT_LOCK_MINUTES} minutes.`,
      423,
      'ACCOUNT_LOCKED'
    );
  }

  // Check account status
  if (user.account_status !== 'active') {
    throw new AppError(
      'Your account has been deactivated. Please contact support.',
      403,
      'ACCOUNT_DEACTIVATED'
    );
  }

  const validPassword = await bcrypt.compare(password, user.password_hash);
  if (!validPassword) {
    const attempts = (user.failed_login_attempts || 0) + 1;
    const updates = { failed_login_attempts: attempts };

    if (attempts >= MAX_FAILED_LOGIN_ATTEMPTS) {
      updates.account_locked_until = new Date(
        Date.now() + ACCOUNT_LOCK_MINUTES * 60 * 1000
      );
    }

    await db('user').where({ id: user.id }).update(updates);

    throw new AppError(
      'The email address or password you entered is incorrect.',
      401,
      'INVALID_CREDENTIALS'
    );
  }

  // Check email verification
  if (!user.email_verified) {
    throw new AppError(
      'Please verify your email address before logging in.',
      403,
      'EMAIL_NOT_VERIFIED'
    );
  }

  // Reset failed login attempts and update last login
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  await db('user').where({ id: user.id }).update({
    failed_login_attempts: 0,
    account_locked_until: null,
    last_login_at: new Date(),
    refresh_token: refreshToken,
  });

  // Get role-specific profile
  let profile = null;
  if (user.role === 'parent') {
    profile = await db('parent').where({ user_id: user.id }).first();
    return {
      access_token: accessToken,
      refresh_token: refreshToken,
      token_type: 'Bearer',
      expires_in: 604800,
      parent: {
        parent_id: profile.id,
        first_name: profile.first_name,
        last_name: profile.last_name,
        email: user.email,
        email_verified: user.email_verified,
      },
    };
  } else if (user.role === 'instructor' || user.role === 'senior_instructor') {
    profile = await db('instructor').where({ user_id: user.id }).first();
    return {
      access_token: accessToken,
      refresh_token: refreshToken,
      token_type: 'Bearer',
      expires_in: 604800,
      instructor: {
        instructor_id: profile.id,
        first_name: profile.first_name,
        last_name: profile.last_name,
        display_name: profile.display_name,
        email: user.email,
        access_level: profile.access_level,
      },
    };
  } else if (user.role === 'admin') {
    profile = await db('admin').where({ user_id: user.id }).first();

    // Check if 2FA is required
    if (user.two_factor_enabled) {
      return {
        requires_2fa: true,
        temp_token: accessToken,
        admin: {
          admin_id: profile.id,
          first_name: profile.first_name,
          last_name: profile.last_name,
          email: user.email,
        },
      };
    }

    return {
      access_token: accessToken,
      refresh_token: refreshToken,
      token_type: 'Bearer',
      expires_in: 604800,
      admin: {
        admin_id: profile.id,
        first_name: profile.first_name,
        last_name: profile.last_name,
        email: user.email,
      },
    };
  }
};

const verifyEmail = async (token) => {
  const jwt = require('jsonwebtoken');
  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw new AppError(
        'This verification link has expired. Please request a new one.',
        422,
        'VERIFICATION_TOKEN_EXPIRED'
      );
    }
    throw new AppError('This verification link is invalid.', 422, 'VERIFICATION_TOKEN_INVALID');
  }

  if (payload.type !== 'email_verification') {
    throw new AppError('This verification link is invalid.', 422, 'VERIFICATION_TOKEN_INVALID');
  }

  const now = new Date();
  await db('user').where({ id: payload.sub }).update({
    email_verified: true,
    email_verified_at: now,
    updated_at: now,
  });

  return { email_verified: true, verified_at: now };
};

const forgotPassword = async (email) => {
  const user = await db('user').where({ email: email.toLowerCase() }).first();
  if (user) {
    const token = generatePasswordResetToken(user.id);
    await emailService.sendPasswordResetEmail(email, token);
  }
  // Always return success to not reveal if email exists
  return {
    message:
      'If an account exists with this email address you will receive a password reset link shortly.',
  };
};

const resetPassword = async ({ token, password }) => {
  const jwt = require('jsonwebtoken');
  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw new AppError('This reset link has expired.', 422, 'RESET_TOKEN_EXPIRED');
    }
    throw new AppError('This reset link is invalid.', 422, 'RESET_TOKEN_INVALID');
  }

  if (payload.type !== 'password_reset') {
    throw new AppError('This reset link is invalid.', 422, 'RESET_TOKEN_INVALID');
  }

  const password_hash = await bcrypt.hash(password, SALT_ROUNDS);
  await db('user').where({ id: payload.sub }).update({
    password_hash,
    refresh_token: null,
    updated_at: new Date(),
  });

  return { message: 'Your password has been reset successfully. Please log in.' };
};

const changePassword = async (userId, { current_password, new_password }) => {
  const user = await db('user').where({ id: userId }).first();
  const valid = await bcrypt.compare(current_password, user.password_hash);
  if (!valid) {
    throw new AppError('Current password is incorrect.', 401, 'INVALID_CREDENTIALS');
  }

  const password_hash = await bcrypt.hash(new_password, SALT_ROUNDS);
  await db('user').where({ id: userId }).update({
    password_hash,
    refresh_token: null,
    updated_at: new Date(),
  });

  return {
    message: 'Your password has been changed successfully. All active sessions have been ended.',
  };
};

const refreshAccessToken = async (refreshTokenValue) => {
  let payload;
  try {
    payload = verifyRefreshToken(refreshTokenValue);
  } catch {
    throw new AppError('Invalid or expired refresh token.', 401, 'INVALID_REFRESH_TOKEN');
  }

  const user = await db('user').where({ id: payload.sub }).first();
  if (!user || user.refresh_token !== refreshTokenValue) {
    throw new AppError('Invalid or expired refresh token.', 401, 'INVALID_REFRESH_TOKEN');
  }

  const accessToken = generateAccessToken(user);
  const newRefreshToken = generateRefreshToken(user);

  await db('user').where({ id: user.id }).update({ refresh_token: newRefreshToken });

  return {
    access_token: accessToken,
    refresh_token: newRefreshToken,
    token_type: 'Bearer',
    expires_in: 604800,
  };
};

const logout = async (userId) => {
  await db('user').where({ id: userId }).update({ refresh_token: null });
  return { message: 'You have been logged out successfully.' };
};

const setup2FA = async (userId) => {
  const user = await db('user').where({ id: userId }).first();
  if (user.role !== 'admin') {
    throw new AppError('2FA is only available for admin accounts.', 403, 'FORBIDDEN');
  }

  const secret = speakeasy.generateSecret({
    name: `SwimTrack (${user.email})`,
    issuer: 'SwimTrack',
  });

  await db('user').where({ id: userId }).update({
    two_factor_secret: secret.base32,
  });

  const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url);

  return {
    secret: secret.base32,
    qr_code: qrCodeUrl,
  };
};

const verify2FA = async (userId, token) => {
  const user = await db('user').where({ id: userId }).first();
  if (!user.two_factor_secret) {
    throw new AppError('2FA has not been set up.', 422, 'TWO_FACTOR_NOT_SETUP');
  }

  const verified = speakeasy.totp.verify({
    secret: user.two_factor_secret,
    encoding: 'base32',
    token,
    window: 1,
  });

  if (!verified) {
    throw new AppError('Invalid 2FA code.', 401, 'INVALID_2FA_CODE');
  }

  if (!user.two_factor_enabled) {
    await db('user').where({ id: userId }).update({ two_factor_enabled: true });
  }

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);
  await db('user').where({ id: userId }).update({ refresh_token: refreshToken });

  const admin = await db('admin').where({ user_id: userId }).first();

  return {
    access_token: accessToken,
    refresh_token: refreshToken,
    token_type: 'Bearer',
    expires_in: 604800,
    admin: {
      admin_id: admin.id,
      first_name: admin.first_name,
      last_name: admin.last_name,
      email: user.email,
    },
  };
};

module.exports = {
  register,
  login,
  verifyEmail,
  forgotPassword,
  resetPassword,
  changePassword,
  refreshAccessToken,
  logout,
  setup2FA,
  verify2FA,
};
