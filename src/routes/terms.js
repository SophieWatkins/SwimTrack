const router = require('express').Router();
const termController = require('../controllers/termController');
const validate = require('../middleware/validate');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');
const { createTermSchema, updateTermSchema } = require('../validators/term');

router.use(authenticate);

// Admin only
router.post('/', authorize('admin'), validate(createTermSchema), termController.create);
router.put('/:term_id', authorize('admin'), validate(updateTermSchema), termController.update);
router.post('/:term_id/set-current', authorize('admin'), termController.setCurrent);

// Any authenticated user
router.get('/', termController.getAll);
router.get('/:term_id', termController.getOne);

module.exports = router;
