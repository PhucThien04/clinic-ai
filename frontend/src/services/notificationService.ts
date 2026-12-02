import {getNotificationActor,readNotificationActivities} from '../utils/notificationActivity';
import {newestNotifications} from '../utils/notificationOrder';
import API from './api';
export interface Notification {
  id:string;title:string;message:string;type:'info'|'warning'|'success';category:string;link:string;timestamp:string;
}
export const notificationService={
  async getNotifications(signal?:AbortSignal):Promise<Notification[]>{
    const actor=getNotificationActor();
    const response=await API.get<{notifications:Notification[]}>('/notifications',{signal});
    return newestNotifications([...response.data.notifications,...(actor?.role==='Bệnh nhân'?readNotificationActivities(actor.id):[])]);
  },
};
