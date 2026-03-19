import { get } from './client';

export const listTerms = () => get('/terms');
export const getTerm = (termId) => get(`/terms/${termId}`);
