const router = require('express').Router();
const classController = require('../controllers/classController');
const validate = require('../middleware/validate');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');
const { createClassSchema } = require('../validators/class');

router.use(authenticate);

// Admin only
router.post('/', authorize('admin'), validate(createClassSchema), classController.create);

// Any authenticated user
router.get('/', classController.getAll);
router.get('/:class_id/availability', classController.getAvailability);

module.exports = router;
