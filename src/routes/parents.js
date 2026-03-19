const router = require('express').Router();
const parentController = require('../controllers/parentController');
const childController = require('../controllers/childController');
const notificationController = require('../controllers/notificationController');
const validate = require('../middleware/validate');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');
const { loadParentProfile } = require('../middleware/ownership');
const { updateParentSchema } = require('../validators/parent');
const { createChildSchema, updateChildSchema } = require('../validators/child');

// All parent routes require authentication as parent
router.use(authenticate, authorize('parent'), loadParentProfile);

// Parent profile
router.get('/me', parentController.getProfile);
router.put('/me', validate(updateParentSchema), parentController.updateProfile);

// Children (nested under parent)
router.get('/me/children', childController.getChildren);
router.post('/me/children', validate(createChildSchema), childController.createChild);

// Notifications (nested under parent)
router.get('/me/notifications', notificationController.getNotifications);
router.get('/me/notifications/unread-count', notificationController.getUnreadCount);
router.put('/me/notifications/:notification_id/read', notificationController.markAsRead);

module.exports = router;
