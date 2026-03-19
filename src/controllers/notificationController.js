const notificationService = require('../services/notificationService');
const { success } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');

exports.getNotifications = asyncHandler(async (req, res) => {
  const { status, cursor, per_page } = req.query;
  const data = await notificationService.getNotificationsForUser(req.user.id, {
    status,
    cursor,
    perPage: parseInt(per_page) || 20,
  });
  success(res, data.notifications, {
    total_unread: data.total_unread,
    cursor: null,
    has_more: data.notifications.length >= (parseInt(per_page) || 20),
    total: data.notifications.length,
    per_page: parseInt(per_page) || 20,
  });
});

exports.getUnreadCount = asyncHandler(async (req, res) => {
  const data = await notificationService.getUnreadCount(req.user.id);
  success(res, data);
});

exports.markAsRead = asyncHandler(async (req, res) => {
  const data = await notificationService.markAsRead(req.params.notification_id, req.user.id);
  success(res, data);
});
