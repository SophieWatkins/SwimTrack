const enrolmentService = require('../services/enrolmentService');
const { success, created } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');

exports.create = asyncHandler(async (req, res) => {
  const enrolment = await enrolmentService.createEnrolment(
    req.body.child_id,
    req.body.class_id,
    req.body.term_id
  );
  created(res, enrolment);
});

exports.getOne = asyncHandler(async (req, res) => {
  const enrolment = await enrolmentService.getEnrolment(req.params.enrolment_id);
  success(res, enrolment);
});

exports.cancel = asyncHandler(async (req, res) => {
  await enrolmentService.cancelEnrolment(req.params.enrolment_id);
  success(res, null, { message: 'Enrolment has been cancelled.' });
});
