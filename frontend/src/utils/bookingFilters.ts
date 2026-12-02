import {getClinicTimestamp} from './dateUtils';
import {normalizeClinicalSearch} from './clinicalExamUtils';

export interface BookingSchedule {
  IdBacSi?:string;IdLichLamViec:string;TenBacSi:string;TenPhongKham:string;NgayLamViec:string;
  GioBatDau:string;GioKetThuc:string;TrangThai:string;GhiChu?:string;
}
export function availableBookingSchedules(schedules:BookingSchedule[],occupied:Set<string>,now:number) {
  return schedules.filter(schedule=>schedule.TrangThai==='Hoạt động'&&!occupied.has(schedule.IdLichLamViec)&&getClinicTimestamp(schedule.NgayLamViec,schedule.GioBatDau)>now);
}
export function parseBookingReason(reason:string,services:{TenDichVu:string}[]=[]) {
  const service=/^Đăng ký dịch vụ:\s*(.+)$/iu.exec(reason.trim())?.[1].trim()||'';
  const event=/^Tham gia sự kiện:\s*(.+)$/iu.exec(reason.trim())?.[1].trim()||'';
  return {service:services.find(item=>normalizeClinicalSearch(item.TenDichVu)===normalizeClinicalSearch(service))?.TenDichVu||service,event};
}

export function initialBookingDate(dates:string[],today:string) {
  return dates.includes(today)?today:dates[0]||today;
}

export function filterBookingSchedules(schedules:BookingSchedule[],doctorId:string,doctorSearch:string,service:string,event='') {
  const doctorKeyword=normalizeClinicalSearch(doctorSearch),serviceKeyword=normalizeClinicalSearch(service),eventKeyword=normalizeClinicalSearch(event);
  return schedules.filter(schedule=>{
    const note=normalizeClinicalSearch(schedule.GhiChu||'').replace(/^(su kien|dich vu)\s*:\s*/, '');
    return (!doctorId||schedule.IdBacSi===doctorId)&&normalizeClinicalSearch(schedule.TenBacSi).includes(doctorKeyword)&&(!serviceKeyword||note.includes(serviceKeyword))&&(!eventKeyword||note.includes(eventKeyword));
  });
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
