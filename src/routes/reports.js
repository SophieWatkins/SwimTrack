const router = require('express').Router();
const reportController = require('../controllers/reportController');
const validate = require('../middleware/validate');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');
const { loadInstructorProfile } = require('../middleware/ownership');
const { termReportSchema, midTermReportSchema } = require('../validators/report');

router.use(authenticate);

// Instructor submits reports
router.post(
  '/term',
  authorize('instructor', 'senior_instructor'),
  loadInstructorProfile,
  validate(termReportSchema),
  reportController.submitTermReport
);

router.post(
  '/mid-term',
  authorize('instructor', 'senior_instructor'),
  loadInstructorProfile,
  validate(midTermReportSchema),
  reportController.submitMidTermReport
);

module.exports = router;
