const router = require('express').Router();
const adminController = require('../controllers/adminController');
const authenticate = require('../middleware/authenticate');

router.use(authenticate);

// Any authenticated user can list instructors
router.get('/', adminController.getInstructors);

module.exports = router;
