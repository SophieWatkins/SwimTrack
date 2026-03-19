import { get, put } from './client';

export const getProfile = () => get('/parents/me');
export const updateProfile = (data) => put('/parents/me', data);
