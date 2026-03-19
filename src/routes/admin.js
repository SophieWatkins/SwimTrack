const router = require('express').Router();
const adminController = require('../controllers/adminController');
const validate = require('../middleware/validate');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');
const { createInstructorSchema } = require('../validators/instructor');

router.use(authenticate, authorize('admin'));

router.get('/dashboard', adminController.getDashboard);
router.get('/pupils', adminController.getPupils);
router.get('/instructors', adminController.getInstructors);
router.post('/instructors', validate(createInstructorSchema), adminController.createInstructor);
router.get('/audit-log', adminController.getAuditLog);

module.exports = router;
