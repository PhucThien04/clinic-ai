import {getNotificationActor,recordNotificationActivity} from '../utils/notificationActivity';
import type {NotificationActor} from '../utils/notificationActivity';
import {showToast} from '../utils/toastBus';
import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

const actors=new WeakMap<object,NotificationActor|null>();

// Đính kèm JWT Token vào request nếu có
API.interceptors.request.use((config) => {
  actors.set(config,getNotificationActor());
  const token = sessionStorage.getItem('token');
  if (token && !['null','undefined'].includes(token.trim()) && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export default API;
// Mọi ghi dữ liệu thành công đều thông báo cho chuông tải lại, không đặt API vào Component.
API.interceptors.response.use(response=>{
  const method=response.config.method?.toLowerCase()||'';const url=response.config.url||'';const actor=actors.get(response.config)||null;
  if(['post','put','patch','delete'].includes(method)){
    recordNotificationActivity(actor,method,url);
    window.dispatchEvent(new Event('notifications-updated'));if(url.startsWith('/patients/'))showToast(response.data?.message||'Đã cập nhật hồ sơ sức khỏe.');
  }
  return response;
});
