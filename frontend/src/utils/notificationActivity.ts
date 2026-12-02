import type {Notification} from '../services/notificationService';
import {mergeReadNotificationIds} from './notificationReadState';
export interface NotificationActor {id:string;role:string}
export function getNotificationActor():NotificationActor|null{
  try{const user=JSON.parse(sessionStorage.getItem('user')||'null');return typeof user?.IdTaiKhoan==='string'&&typeof user?.VaiTro==='string'?{id:user.IdTaiKhoan.trim(),role:user.VaiTro}:null;}catch{return null;}
}
export function readNotificationActivities(userId:string):Notification[]{
  try{const items:unknown=JSON.parse(localStorage.getItem(`clinic_notif_activity_${userId.trim()}`)||'[]');return Array.isArray(items)?items.filter((item):item is Notification=>item&&typeof item.id==='string'&&typeof item.title==='string'&&typeof item.message==='string'&&item.type==='success'&&item.category==='activity'&&['/profile','/patient-history'].includes(item.link)&&Number.isFinite(Date.parse(item.timestamp))).slice(-20):[];}catch{return [];}
}
export function recordNotificationActivity(actor:NotificationActor|null,method:string,url:string){
  if(actor?.role!=='Bệnh nhân'||!actor.id)return;
  let title='',link='/profile';
  if(url==='/profile')title='Đã cập nhật thông tin cá nhân / ảnh đại diện';
  else if(url.startsWith('/upload')&&method==='delete')title='Đã xóa ảnh trong thư viện ảnh đại diện';
  else if(url==='/profile/password')title='Đã đổi mật khẩu';
  else if(/^\/patients\/(profiles|relatives|histories)(\/[^/]+)?$/.test(url)){
    link='/patient-history';const target=url.includes('/histories')?'tiền sử bệnh nền':'hồ sơ sức khỏe / người thân';
    title=`Đã ${method==='delete'?'xóa':method==='post'?'thêm':'cập nhật'} ${target}`;
  }
  if(!title)return;
  const item:Notification={id:`activity-${(globalThis.crypto?.randomUUID?.()||`${Date.now()}-${Math.random()}`)}`,title,message:'Hoạt động cập nhật thành công trên tài khoản của bạn.',type:'success',category:'activity',link,timestamp:new Date().toISOString()};
  try{localStorage.setItem(`clinic_notif_activity_${actor.id.trim()}`,JSON.stringify([...readNotificationActivities(actor.id),item].slice(-20)));}catch{/* Không làm thất bại thao tác đã được Backend lưu. */}
}
export function markOwnNotificationRead(actor:NotificationActor|null,id:string){
  if(!actor?.id)return;
  const key=`clinic_notif_read_${actor.id.trim()}`;let ids:string[]=[];
  try{const stored:unknown=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(stored))ids=stored.filter((value):value is string=>typeof value==='string');}catch{/* Dữ liệu storage hỏng được thay bằng danh sách rỗng. */}
  try{localStorage.setItem(key,JSON.stringify(mergeReadNotificationIds(ids,[],[id])));}catch{/* Storage có thể bị trình duyệt chặn. */}
  window.dispatchEvent(new Event('notification-read-changed'));
}
