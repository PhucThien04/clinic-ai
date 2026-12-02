import {getNotificationActor,readNotificationActivities} from '../utils/notificationActivity';
import {newestNotifications} from '../utils/notificationOrder';
import API from './api';
import {getClinicalQueue} from './examinationService';
import {scheduleService} from './scheduleService';
import {doctorNotifications} from '../utils/doctorNotifications';
import {staffService} from './staffService';
import {staffShiftNotifications} from '../utils/staffShiftNotifications';
import {nurseNotifications} from '../utils/nurseNotifications';
import {getVietnamToday} from '../utils/clinicalExamUtils';
export interface Notification {
  id:string;title:string;message:string;type:'info'|'warning'|'success';category:string;link:string;timestamp:string;
}
export const notificationService={
  async getNotifications(signal?:AbortSignal):Promise<Notification[]>{
    const actor=getNotificationActor();
    if(actor?.role==='Y tá'){
      const queue=await getClinicalQueue({all:true},signal);
      return newestNotifications([...nurseNotifications(queue,getVietnamToday()),...readNotificationActivities(actor.id)]);
    }
    if(actor?.role==='Bác sĩ'){
      const [queue,schedules]=await Promise.all([getClinicalQueue({all:true},signal),scheduleService.mine(signal)]);
      return newestNotifications([...doctorNotifications(queue,schedules,actor.id),...readNotificationActivities(actor.id)]);
    }
    if(actor?.role==='Nhân viên'){
      const [response,schedules]=await Promise.all([API.get<{notifications:Notification[]}>('/notifications',{signal}),staffService.getSchedules(signal)]);
      return newestNotifications([...response.data.notifications.filter(item=>item.category!=='shift-request'),...staffShiftNotifications(schedules),...readNotificationActivities(actor.id)]);
    }
    const response=await API.get<{notifications:Notification[]}>('/notifications',{signal});
    return newestNotifications([...response.data.notifications,...(actor?readNotificationActivities(actor.id):[])]);
  },
};
