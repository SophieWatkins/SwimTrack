const router = require('express').Router();
const badgeController = require('../controllers/badgeController');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');
const { loadInstructorProfile, teachesChild } = require('../middleware/ownership');

router.use(authenticate);

// Instructor awards a distance badge
router.post(
  '/:child_id/award',
  authorize('instructor', 'senior_instructor'),
  loadInstructorProfile,
  teachesChild,
  badgeController.awardBadge
);

module.exports = router;
