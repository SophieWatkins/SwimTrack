const router = require('express').Router();
const notificationController = require('../controllers/notificationController');
const authenticate = require('../middleware/authenticate');

router.use(authenticate);

router.get('/', notificationController.getNotifications);
router.get('/unread-count', notificationController.getUnreadCount);
router.put('/:notification_id/read', notificationController.markAsRead);

module.exports = router;
