import { post } from './client';

export const login = (email, password) =>
  post('/auth/login', { email, password });

export const register = (data) =>
  post('/auth/register', data);

export const forgotPassword = (email) =>
  post('/auth/forgot-password', { email });

export const resetPassword = (data) =>
  post('/auth/reset-password', data);

export const changePassword = (data) =>
  post('/auth/change-password', data);

export const logout = () =>
  post('/auth/logout');
