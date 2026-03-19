const router = require('express').Router();
const enrolmentController = require('../controllers/enrolmentController');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');

router.use(authenticate);

// Admin can create enrolments directly
router.post('/', authorize('admin'), enrolmentController.create);

// Any authenticated user
router.get('/:enrolment_id', enrolmentController.getOne);

// Admin can cancel
router.post('/:enrolment_id/cancel', authorize('admin'), enrolmentController.cancel);

module.exports = router;
