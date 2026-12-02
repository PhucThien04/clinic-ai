import {getClinicTimestamp} from './dateUtils';
export const CANCELLATION_CUTOFF_MS=6*60*60*1000;
export const cancellationCutoffMessage='Không thể hủy lịch cận giờ khám. Vui lòng hủy trước giờ khám ít nhất 6 tiếng hoặc liên hệ phòng khám để được hỗ trợ.';
interface TimedAppointment {TrangThai:string;NgayLamViec:string;GioBatDau:string}
export function appointmentTiming(appointment:TimedAppointment,now:number) {
  const remaining=getClinicTimestamp(appointment.NgayLamViec,appointment.GioBatDau)-now;
  const pending=['Đã đặt','Chờ duyệt'].includes(appointment.TrangThai);
  const cutoff=pending&&(!Number.isFinite(remaining)||remaining<CANCELLATION_CUTOFF_MS);
  const overdue=cutoff||(appointment.TrangThai==='Đã xác nhận'&&remaining<0);
  return {remaining,pending,cutoff,overdue,canCancel:['Đã đặt','Chờ duyệt','Đã xác nhận'].includes(appointment.TrangThai)&&Number.isFinite(remaining)&&remaining>=CANCELLATION_CUTOFF_MS,canModify:pending&&Number.isFinite(remaining)&&remaining>=CANCELLATION_CUTOFF_MS,label:overdue?'Quá hạn':appointment.TrangThai};
}

export const appointmentTabs=[
  {value:'all',label:'Tất cả'},{value:'pending',label:'Chờ xác nhận'},
  {value:'overdue',label:'Quá hạn'},
  {value:'confirmed',label:'Đã xác nhận'},{value:'inProgress',label:'Đang khám'},
  {value:'completed',label:'Hoàn thành'},{value:'cancelled',label:'Đã hủy'},
] as const;
export type AppointmentTab=typeof appointmentTabs[number]['value'];
export function matchesAppointmentStatus(appointment:TimedAppointment,tab:AppointmentTab,now:number){
  const timing=appointmentTiming(appointment,now),status=appointment.TrangThai;
  return tab==='all'||(tab==='pending'&&timing.canModify)||(tab==='overdue'&&timing.overdue)
    ||(tab==='confirmed'&&status==='Đã xác nhận'&&!timing.overdue)||(tab==='inProgress'&&status==='Đang khám')
    ||(tab==='completed'&&status==='Hoàn thành')||(tab==='cancelled'&&status==='Đã hủy');
}
