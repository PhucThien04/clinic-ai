import API from './api';
import type {WorkSchedule} from './staffService';
export interface ShiftChangeRequest {status:'pending'|'approved'|'rejected'|'cancelled';action:'reschedule'|'suspend';doctorId:string;revision:string;newDate:string;newStart:string;newEnd:string;reason:string;staffNote:string;original:{date:string;start:string;end:string}}
export const scheduleService={
  mine:async(signal?:AbortSignal)=>(await API.get<WorkSchedule[]>('/schedules/mine',{signal})).data,
  request:(id:string,data:object)=>API.post(`/schedules/${encodeURIComponent(id)}/change-request`,data),
  cancel:(id:string)=>API.delete(`/schedules/${encodeURIComponent(id)}/change-request`),
  resolve:(id:string,data:object)=>API.put(`/schedules/${encodeURIComponent(id)}/change-request/resolve`,data),
};
