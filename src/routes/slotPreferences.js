const router = require('express').Router();
const slotPreferenceController = require('../controllers/slotPreferenceController');
const validate = require('../middleware/validate');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');
const { loadParentProfile } = require('../middleware/ownership');
const { submitPreferencesSchema } = require('../validators/slotPreference');

router.use(authenticate);

// Parent submits slot preferences
router.post(
  '/',
  authorize('parent'),
  loadParentProfile,
  validate(submitPreferencesSchema),
  slotPreferenceController.submit
);

module.exports = router;
