const reportService = require('../services/reportService');
const { success, created } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');

exports.submitTermReport = asyncHandler(async (req, res) => {
  const report = await reportService.submitTermReport(req.instructor.id, req.body);
  created(res, report);
});

exports.submitMidTermReport = asyncHandler(async (req, res) => {
  const report = await reportService.submitMidTermReport(req.instructor.id, req.body);
  created(res, report);
});

exports.getTermReport = asyncHandler(async (req, res) => {
  const report = await reportService.getTermReport(req.params.child_id, req.params.term_id);
  success(res, report);
});

exports.getMidTermReport = asyncHandler(async (req, res) => {
  const report = await reportService.getMidTermReport(req.params.child_id, req.params.term_id);
  success(res, report);
});
