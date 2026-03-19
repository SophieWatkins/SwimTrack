import { get } from './client';

export const listClasses = (filters = {}) => {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, val]) => {
    if (val) params.set(key, val);
  });
  const qs = params.toString();
  return get(`/classes${qs ? '?' + qs : ''}`);
};

export const getClassAvailability = (classId) =>
  get(`/classes/${classId}/availability`);
