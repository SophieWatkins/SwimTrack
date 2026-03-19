import { get } from './client';

export const getChildAssessments = (childId, enrolmentId) => {
  const params = enrolmentId ? `?enrolment_id=${enrolmentId}` : '';
  return get(`/children/${childId}/assessments${params}`);
};
