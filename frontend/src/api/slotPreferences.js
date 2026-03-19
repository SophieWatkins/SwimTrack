import { post } from './client';

export const submitPreferences = (data) => post('/slot-preferences', data);
