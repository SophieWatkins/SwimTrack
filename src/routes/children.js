const router = require('express').Router();
const childController = require('../controllers/childController');
const assessmentController = require('../controllers/assessmentController');
const reportController = require('../controllers/reportController');
const badgeController = require('../controllers/badgeController');
const validate = require('../middleware/validate');
const authenticate = require('../middleware/authenticate');
const { loadParentProfile, loadInstructorProfile, ownsChild, teachesChild } = require('../middleware/ownership');
const { updateChildSchema } = require('../validators/child');

router.use(authenticate);

// GET /children/:child_id - any authenticated user with appropriate access
router.get('/:child_id',
  loadParentProfile,
  loadInstructorProfile,
  childController.getChild
);

// PUT /children/:child_id - parent only
router.put('/:child_id',
  loadParentProfile,
  ownsChild,
  validate(updateChildSchema),
  childController.updateChild
);

// DELETE /children/:child_id - parent only (deactivate)
router.delete('/:child_id',
  loadParentProfile,
  ownsChild,
  childController.deactivateChild
);

// Assessments for a child
router.get('/:child_id/assessments',
  loadParentProfile,
  loadInstructorProfile,
  assessmentController.getChildAssessments
);

// Reports for a child
router.get('/:child_id/reports/term/:term_id',
  loadParentProfile,
  loadInstructorProfile,
  reportController.getTermReport
);

router.get('/:child_id/reports/mid-term/:term_id',
  loadParentProfile,
  loadInstructorProfile,
  reportController.getMidTermReport
);

// Badges for a child
router.get('/:child_id/badges',
  loadParentProfile,
  loadInstructorProfile,
  badgeController.getChildBadges
);

router.post('/:child_id/badges',
  loadInstructorProfile,
  teachesChild,
  badgeController.awardBadge
);

module.exports = router;
