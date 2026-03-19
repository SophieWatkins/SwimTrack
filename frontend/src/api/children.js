import { get, post, put, del } from './client';

export const listChildren = () => get('/parents/me/children');
export const getChild = (childId) => get(`/children/${childId}`);
export const createChild = (data) => post('/parents/me/children', data);
export const updateChild = (childId, data) => put(`/children/${childId}`, data);
export const deactivateChild = (childId) => del(`/children/${childId}`);
