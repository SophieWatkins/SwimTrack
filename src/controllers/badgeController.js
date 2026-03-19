const badgeService = require('../services/badgeService');
const { success, created } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');

exports.getChildBadges = asyncHandler(async (req, res) => {
  const badges = await badgeService.getChildBadges(req.params.child_id);
  success(res, badges);
});

exports.awardBadge = asyncHandler(async (req, res) => {
  const result = await badgeService.awardDistanceBadge(
    req.params.child_id,
    req.instructor.id,
    req.body
  );
  created(res, result);
});
