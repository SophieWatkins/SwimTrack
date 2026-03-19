const slotPreferenceService = require('../services/slotPreferenceService');
const { created } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');

exports.submit = asyncHandler(async (req, res) => {
  const result = await slotPreferenceService.submitPreferences(req.parent.id, req.body);
  created(res, result);
});
