const parentService = require('../services/parentService');
const { success } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');

exports.getProfile = asyncHandler(async (req, res) => {
  const data = await parentService.getProfile(req.user.id);
  success(res, data);
});

exports.updateProfile = asyncHandler(async (req, res) => {
  const data = await parentService.updateProfile(req.user.id, req.body);
  success(res, data);
});
