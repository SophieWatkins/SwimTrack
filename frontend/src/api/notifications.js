import { get, put } from './client';

export const listNotifications = ({ status, cursor, per_page } = {}) => {
  const params = new URLSearchParams();
  if (status) params.set('status', status);
  if (cursor) params.set('cursor', cursor);
  if (per_page) params.set('per_page', per_page);
  const qs = params.toString();
  return get(`/notifications${qs ? '?' + qs : ''}`);
};

export const getUnreadCount = () => get('/notifications/unread-count');

export const markAsRead = (notificationId) =>
  put(`/notifications/${notificationId}/read`);
