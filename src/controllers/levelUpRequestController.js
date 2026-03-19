const levelUpRequestService = require('../services/levelUpRequestService');
const { success, created } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');

exports.create = asyncHandler(async (req, res) => {
  const request = await levelUpRequestService.createLevelUpRequest(req.instructor.id, req.body);
  created(res, request);
});

exports.respond = asyncHandler(async (req, res) => {
  const result = await levelUpRequestService.respondToLevelUpRequest(
    req.params.request_id,
    req.parent.id,
    req.body.response
  );
  success(res, result);
});

exports.getForChild = asyncHandler(async (req, res) => {
  const requests = await levelUpRequestService.getLevelUpRequests(req.params.child_id);
  success(res, requests, { total: requests.length });
});
