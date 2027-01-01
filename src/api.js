import axios from 'axios';
import { API_BASE } from './config';

function getUserToken() {
  try {
    const stored = JSON.parse(window.localStorage.getItem('userInfo') || 'null');
    return stored?.token || stored?.accessToken || stored?.access_token ||
      stored?.user?.token || stored?.user?.accessToken || '';
  } catch {
    return '';
  }
}

export const api = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
  withCredentials: false,
});

api.interceptors.request.use((request) => {
  const token = getUserToken();
  if (token) request.headers.set('Authorization', `Bearer ${token}`);
  return request;
});
