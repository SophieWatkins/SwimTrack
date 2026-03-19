import { get } from './client';

export const getTermReport = (childId, termId) =>
  get(`/children/${childId}/reports/term/${termId}`);

export const getMidTermReport = (childId, termId) =>
  get(`/children/${childId}/reports/mid-term/${termId}`);
