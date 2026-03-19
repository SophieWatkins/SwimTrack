import { get } from './client';

export const getChildBadges = (childId) => get(`/children/${childId}/badges`);
