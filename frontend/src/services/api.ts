import {getNotificationActor,recordNotificationActivity,markOwnNotificationRead} from '../utils/notificationActivity';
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
    const match=/^\/appointments\/([^/]+)\/status$/.exec(url);
    if(actor?.role==='Nhân viên'&&method==='put'&&match){
      try{const body=typeof response.config.data==='string'?JSON.parse(response.config.data):response.config.data;if(body?.TrangThai==='Đã xác nhận')markOwnNotificationRead(actor,`staff-confirmed-${decodeURIComponent(match[1]).trim()}`);}catch{/* Không tác động kết quả API khi payload không phải JSON. */}
    }
    window.dispatchEvent(new Event('notifications-changed'));if(url.startsWith('/patients/'))showToast(response.data?.message||'Đã cập nhật hồ sơ sức khỏe.');
  }
  return response;
});
