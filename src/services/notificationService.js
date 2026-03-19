const db = require('../config/database');
const logger = require('../config/logger');

const createNotification = async ({
  recipientType,
  recipientId,
  notificationCode,
  channel = 'in_app',
  title,
  body,
  relatedEntityType = null,
  relatedEntityId = null,
  metadata = null,
}) => {
  const [notification] = await db('notification')
    .insert({
      recipient_type: recipientType,
      recipient_id: recipientId,
      notification_code: notificationCode,
      channel,
      title,
      body,
      status: 'sent',
      sent_at: new Date(),
      related_entity_type: relatedEntityType,
      related_entity_id: relatedEntityId,
      metadata: metadata ? JSON.stringify(metadata) : null,
    })
    .returning('*');

  logger.info(`Notification ${notificationCode} sent to ${recipientType} ${recipientId}`);
  return notification;
};

const getNotificationsForUser = async (userId, { status, perPage = 20, cursor } = {}) => {
  // Find the recipient id based on user role
  let recipientId;
  const user = await db('user').where({ id: userId }).first();

  if (user.role === 'parent') {
    const parent = await db('parent').where({ user_id: userId }).first();
    recipientId = parent.id;
  } else if (user.role === 'instructor' || user.role === 'senior_instructor') {
    const instructor = await db('instructor').where({ user_id: userId }).first();
    recipientId = instructor.id;
  } else {
    const admin = await db('admin').where({ user_id: userId }).first();
    recipientId = admin.id;
  }

  let query = db('notification')
    .where({ recipient_id: recipientId })
    .orderBy('created_at', 'desc')
    .limit(perPage);

  if (status) {
    if (status === 'unread') {
      query = query.whereNull('read_at');
    } else {
      query = query.where({ status });
    }
  }

  if (cursor) {
    try {
      const decoded = JSON.parse(Buffer.from(cursor, 'base64').toString());
      query = query.where('created_at', '<', decoded.created_at);
    } catch {
      // ignore invalid cursor
    }
  }

  const notifications = await query;

  // Get unread count
  const unreadCount = await db('notification')
    .where({ recipient_id: recipientId })
    .whereNull('read_at')
    .count('* as count')
    .first();

  return {
    notifications: notifications.map((n) => ({
      notification_id: n.id,
      notification_code: n.notification_code,
      channel: n.channel,
      title: n.title,
      body: n.body,
      status: n.read_at ? 'read' : 'unread',
      related_entity_type: n.related_entity_type,
      related_entity_id: n.related_entity_id,
      sent_at: n.sent_at,
      read_at: n.read_at,
    })),
    total_unread: parseInt(unreadCount.count),
  };
};

const markAsRead = async (notificationId, userId) => {
  const now = new Date();
  await db('notification').where({ id: notificationId }).update({
    read_at: now,
    status: 'read',
  });

  return {
    notification_id: notificationId,
    status: 'read',
    read_at: now,
  };
};

const getUnreadCount = async (userId) => {
  const user = await db('user').where({ id: userId }).first();
  let recipientId;
  if (user.role === 'parent') {
    const parent = await db('parent').where({ user_id: userId }).first();
    recipientId = parent.id;
  } else if (user.role === 'instructor' || user.role === 'senior_instructor') {
    const instructor = await db('instructor').where({ user_id: userId }).first();
    recipientId = instructor.id;
  } else {
    const admin = await db('admin').where({ user_id: userId }).first();
    recipientId = admin.id;
  }

  const result = await db('notification')
    .where({ recipient_id: recipientId })
    .whereNull('read_at')
    .count('* as count')
    .first();

  return { unread_count: parseInt(result.count) };
};

module.exports = {
  createNotification,
  getNotificationsForUser,
  markAsRead,
  getUnreadCount,
};
