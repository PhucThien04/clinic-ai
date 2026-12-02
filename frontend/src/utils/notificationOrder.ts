import type {Notification} from '../services/notificationService';
export function newestNotifications(items:Notification[]){
  const timestamp=(value:string)=>{const parsed=Date.parse(value);return Number.isFinite(parsed)?parsed:0;};
  return [...items].sort((a,b)=>timestamp(b.timestamp)-timestamp(a.timestamp)||a.id.localeCompare(b.id));
}
