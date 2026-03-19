const router = require('express').Router();
const savedCardController = require('../controllers/savedCardController');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');
const { loadParentProfile } = require('../middleware/ownership');

router.use(authenticate, authorize('parent'), loadParentProfile);

router.get('/', savedCardController.getAll);
router.post('/', savedCardController.add);
router.delete('/:card_id', savedCardController.remove);

module.exports = router;
