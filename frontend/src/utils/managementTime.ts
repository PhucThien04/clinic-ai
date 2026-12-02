import {getClinicTimestamp} from './dateUtils';

export function vietnamDateTimeInput(now=Date.now()){
  const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(now);
  const value=(type:string)=>parts.find(part=>part.type===type)?.value||'';
  return `${value('year')}-${value('month')}-${value('day')}T${value('hour')}:${value('minute')}`;
}

export function scheduleTimeError(day:string,start:string,now=Date.now()){
  const timestamp=getClinicTimestamp(day,start);
  return !Number.isFinite(timestamp)||timestamp<=now?'Không thể tạo hoặc chuyển ca làm việc sang ngày/giờ trong quá khứ.':'';
}

export function eventTimeError(start:string,end:string,previousStart:string,updating:boolean,now=Date.now()){
  const timestamp=(value:string)=>getClinicTimestamp(value.slice(0,10),value.slice(11));
  if((start&&!end)||(!start&&end)||(start&&end&&(!Number.isFinite(timestamp(start))||!Number.isFinite(timestamp(end))||timestamp(end)<=timestamp(start))))return 'Thời điểm bắt đầu sự kiện phải trước thời điểm kết thúc.';
  if(start&&(!updating||timestamp(start)!==timestamp(previousStart))&&timestamp(start)<now)return 'Thời gian bắt đầu sự kiện không được ở trong quá khứ.';
  return '';
}
