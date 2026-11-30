import {getClinicTimestamp} from './dateUtils';
import {normalizeClinicalSearch} from './clinicalExamUtils';

export interface BookingSchedule {
  IdBacSi?:string;IdLichLamViec:string;TenBacSi:string;TenPhongKham:string;NgayLamViec:string;
  GioBatDau:string;GioKetThuc:string;TrangThai:string;GhiChu?:string;
}
export function availableBookingSchedules(schedules:BookingSchedule[],occupied:Set<string>,now:number) {
  return schedules.filter(schedule=>schedule.TrangThai==='Hoạt động'&&!occupied.has(schedule.IdLichLamViec)&&getClinicTimestamp(schedule.NgayLamViec,schedule.GioBatDau)>now);
}
export function filterBookingSchedules(schedules:BookingSchedule[],doctorId:string,doctorSearch:string,service:string) {
  const doctorKeyword=normalizeClinicalSearch(doctorSearch),serviceKeyword=normalizeClinicalSearch(service);
  return schedules.filter(schedule=>(!doctorId||schedule.IdBacSi===doctorId)&&normalizeClinicalSearch(schedule.TenBacSi).includes(doctorKeyword)&&(!serviceKeyword||normalizeClinicalSearch(schedule.GhiChu||'').includes(serviceKeyword)));
}

export function serviceBookingReason(currentReason:string,lastAutoReason:string,serviceName:string) {
  return !currentReason.trim()||currentReason===lastAutoReason?`Đăng ký dịch vụ: ${serviceName}`.slice(0,255):null;
}

export function bookingSchedulesForDate(schedules:BookingSchedule[],date:string) {
  return schedules.filter(row=>row.NgayLamViec.split('T')[0]===date);
}

export function calendarMonthDays(month:string) {
  const [year,number]=month.split('-').map(Number);
  const start=new Date(Date.UTC(year,number-1,1));
  const offset=(start.getUTCDay()+6)%7;
  const count=new Date(Date.UTC(year,number,0)).getUTCDate();
  return Array.from({length:Math.ceil((offset+count)/7)*7},(_,index)=>{
    const day=index-offset+1;
    return day<1||day>count?null:`${month}-${String(day).padStart(2,'0')}`;
  });
}
export function shiftCalendarMonth(month:string,offset:number) {
  const [year,number]=month.split('-').map(Number);
  const date=new Date(Date.UTC(year,number-1+offset,1));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth()+1).padStart(2,'0')}`;
}
