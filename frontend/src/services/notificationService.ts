import {getNotificationActor,readNotificationActivities} from '../utils/notificationActivity';
import {newestNotifications} from '../utils/notificationOrder';
import API from './api';
import {getClinicalQueue} from './examinationService';
import {scheduleService} from './scheduleService';
import {doctorNotifications} from '../utils/doctorNotifications';
export interface Notification {
  id:string;title:string;message:string;type:'info'|'warning'|'success';category:string;link:string;timestamp:string;
}
export const notificationService={
  async getNotifications(signal?:AbortSignal):Promise<Notification[]>{
    const actor=getNotificationActor();
    if(actor?.role==='Bác sĩ'){
      const [queue,schedules]=await Promise.all([getClinicalQueue({all:true},signal),scheduleService.mine(signal)]);
      return newestNotifications([...doctorNotifications(queue,schedules,actor.id),...readNotificationActivities(actor.id)]);
    }
    const response=await API.get<{notifications:Notification[]}>('/notifications',{signal});
    return newestNotifications([...response.data.notifications,...(actor?.role==='Bệnh nhân'?readNotificationActivities(actor.id):[])]);
  },
};
