import { get } from './client';

export const getEnrolment = (enrolmentId) => get(`/enrolments/${enrolmentId}`);
