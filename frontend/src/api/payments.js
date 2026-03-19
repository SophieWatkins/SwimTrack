import { get, post } from './client';

export const createPaymentIntent = (data) => post('/payments/create-intent', data);
export const confirmPayment = (data) => post('/payments/confirm', data);
export const getPaymentHistory = () => get('/payments/history');
