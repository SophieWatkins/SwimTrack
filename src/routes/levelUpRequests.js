const router = require('express').Router();
const levelUpRequestController = require('../controllers/levelUpRequestController');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');
const { loadInstructorProfile, loadParentProfile } = require('../middleware/ownership');

router.use(authenticate);

// Instructor creates level-up request
router.post(
  '/',
  authorize('instructor', 'senior_instructor'),
  loadInstructorProfile,
  levelUpRequestController.create
);

// Parent responds to level-up request
router.put(
  '/:request_id/respond',
  authorize('parent'),
  loadParentProfile,
  levelUpRequestController.respond
);

// Get level-up requests for a child
router.get(
  '/child/:child_id',
  levelUpRequestController.getForChild
);

module.exports = router;
