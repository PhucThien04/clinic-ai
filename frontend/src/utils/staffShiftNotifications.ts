import type {WorkSchedule} from '../services/staffService';
import type {Notification} from '../services/notificationService';
export function staffShiftNotifications(rows:WorkSchedule[]):Notification[]{
  return rows.filter(row=>row.YeuCauDoiLich).map(row=>{
    const request=row.YeuCauDoiLich!;
    const title=request.status==='cancelled'?'Bác sĩ đã hủy yêu cầu đổi lịch':request.status==='pending'?'Yêu cầu đổi lịch':request.status==='approved'?'Đã duyệt yêu cầu đổi lịch':'Đã từ chối yêu cầu đổi lịch';
    return {id:`staff-shift:${row.IdLichLamViec.trim()}:${request.revision}:${request.status}`,title:`${title} · BS. ${row.TenBacSi}`,message:request.status==='cancelled'?`${row.NgayLamViec.split('-').reverse().join('/')} · ${row.GioBatDau.slice(0,5)}–${row.GioKetThuc.slice(0,5)}`:request.staffNote||request.reason,type:request.status==='approved'?'success':request.status==='pending'?'warning':'info',category:'shift-request',timestamp:row.Timestamp||'',link:`/staff?tab=shift-requests&scheduleId=${encodeURIComponent(row.IdLichLamViec.trim())}`};
  });
}
