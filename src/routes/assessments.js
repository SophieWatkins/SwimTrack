const router = require('express').Router();
const assessmentController = require('../controllers/assessmentController');
const validate = require('../middleware/validate');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');
const { loadInstructorProfile } = require('../middleware/ownership');
const { updateAssessmentSchema } = require('../validators/assessment');

router.use(authenticate);

// Instructor updates an assessment record
router.put(
  '/:record_id',
  authorize('instructor', 'senior_instructor'),
  loadInstructorProfile,
  validate(updateAssessmentSchema),
  assessmentController.updateAssessmentRecord
);

module.exports = router;
