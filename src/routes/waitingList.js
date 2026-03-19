const router = require('express').Router();
const waitingListController = require('../controllers/waitingListController');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');
const { loadParentProfile } = require('../middleware/ownership');

router.use(authenticate);

// Parent responds to waiting list offer
router.put(
  '/:waiting_list_id/respond',
  authorize('parent'),
  loadParentProfile,
  waitingListController.respond
);

// Admin/instructor views waiting list for a class
router.get(
  '/class/:class_id',
  authorize('admin', 'instructor', 'senior_instructor'),
  waitingListController.getForClass
);

module.exports = router;
