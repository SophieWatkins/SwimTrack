const authService = require('../services/authService');
const { success, created } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');

exports.register = asyncHandler(async (req, res) => {
  const data = await authService.register(req.body);
  created(res, data, {
    message: 'Account created. Please check your email to verify your account.',
  });
});

exports.login = asyncHandler(async (req, res) => {
  const data = await authService.login(req.body);
  success(res, data);
});

exports.verifyEmail = asyncHandler(async (req, res) => {
  const data = await authService.verifyEmail(req.body.token);
  success(res, data, { message: 'Your email address has been verified.' });
});

exports.forgotPassword = asyncHandler(async (req, res) => {
  const data = await authService.forgotPassword(req.body.email);
  success(res, null, { message: data.message });
});

exports.resetPassword = asyncHandler(async (req, res) => {
  const data = await authService.resetPassword(req.body);
  success(res, null, { message: data.message });
});

exports.changePassword = asyncHandler(async (req, res) => {
  const data = await authService.changePassword(req.user.id, req.body);
  success(res, null, { message: data.message });
});

exports.refreshToken = asyncHandler(async (req, res) => {
  const data = await authService.refreshAccessToken(req.body.refresh_token);
  success(res, data);
});

exports.logout = asyncHandler(async (req, res) => {
  const data = await authService.logout(req.user.id);
  success(res, null, { message: data.message });
});

exports.setup2FA = asyncHandler(async (req, res) => {
  const data = await authService.setup2FA(req.user.id);
  success(res, data);
});

exports.verify2FA = asyncHandler(async (req, res) => {
  const data = await authService.verify2FA(req.user.id, req.body.token);
  success(res, data);
});
