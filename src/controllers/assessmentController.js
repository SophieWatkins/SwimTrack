const assessmentService = require('../services/assessmentService');
const { success } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');

exports.getChildAssessments = asyncHandler(async (req, res) => {
  const records = await assessmentService.getChildAssessments(
    req.params.child_id,
    req.query.enrolment_id
  );
  success(res, records, { total: records.length });
});

exports.updateAssessmentRecord = asyncHandler(async (req, res) => {
  const record = await assessmentService.updateAssessmentRecord(
    req.params.record_id,
    req.instructor.id,
    req.body
  );
  success(res, record);
});
