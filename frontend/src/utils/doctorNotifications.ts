import type {ClinicalQueueItem} from '../services/examinationService';
import type {WorkSchedule} from '../services/staffService';
import type {Notification} from '../services/notificationService';
export function doctorNotifications(queue:ClinicalQueueItem[],schedules:WorkSchedule[],doctorId:string):Notification[]{
  const visits=queue.filter(row=>row.LaCaCuaToi&&['Đã xác nhận','Đang khám','Hoàn thành'].includes(row.TrangThaiLich)).map((row):Notification=>{
    const completed=row.TrangThaiLich==='Hoàn thành';
    const state=completed?'completed':row.DaDoSinhHieu?'ready':'waiting';
    return {id:`doctor-${state}-${row.IdChiTietLD.trim()}`,title:`${completed?'Đã hoàn thành khám':row.DaDoSinhHieu?'Bệnh nhân sẵn sàng khám':'Lịch khám mới chờ sinh hiệu'} · ${row.TenBenhNhan||'Bệnh nhân'}`,message:`${row.NgayLamViec.split('-').reverse().join('/')} · ${row.GioBatDau.slice(0,5)} · ${row.TenPhongKham}`,type:completed?'success':row.DaDoSinhHieu?'warning':'info',category:'appointment',timestamp:row.Timestamp||'',link:`${completed?'/doctor/history':'/doctor'}?appointmentId=${encodeURIComponent(row.IdChiTietLD.trim())}&profileId=${encodeURIComponent(row.IdHoSoBenhNhan.trim())}`};
  });
  const shifts=schedules.filter(row=>row.YeuCauDoiLich?.doctorId===doctorId.trim()).map((row):Notification=>{
    const request=row.YeuCauDoiLich!;
    return {id:`shift:${row.IdLichLamViec.trim()}:${request.revision}:${request.status}`,title:request.status==='cancelled'?'Đã hủy yêu cầu đổi lịch':request.status==='pending'?'Đã gửi yêu cầu đổi lịch (Chờ duyệt)':`Yêu cầu đổi lịch: ${request.status==='approved'?'Đã duyệt':'Từ chối'}`,message:request.status==='cancelled'?`${row.NgayLamViec.split('-').reverse().join('/')} · ${row.GioBatDau.slice(0,5)}–${row.GioKetThuc.slice(0,5)} · Đã hủy yêu cầu: ${request.reason}`:request.staffNote||request.reason,type:request.status==='approved'?'success':'info',category:'shift-request',timestamp:row.Timestamp||'',link:`/doctor/schedules?scheduleId=${encodeURIComponent(row.IdLichLamViec.trim())}`};
  });
  return [...visits,...shifts];
}
