import type {ClinicalQueueItem} from '../services/examinationService';
import type {Notification} from '../services/notificationService';
export function nurseNotifications(rows:ClinicalQueueItem[],today:string):Notification[]{
  return rows.filter(row=>row.DaDoSinhHieu||row.NgayLamViec===today&&['Đã xác nhận','Đang khám'].includes(row.TrangThaiLich)).map(row=>{
    const done=Boolean(row.DaDoSinhHieu);
    return {id:`nurse-vitals-${done?'done-':''}${row.IdChiTietLD.trim()}`,title:`${done?'Đã ghi nhận sinh hiệu':'Chờ đo sinh hiệu'} · ${row.TenBenhNhan||'Bệnh nhân'}`,message:`${row.NgayLamViec.split('-').reverse().join('/')} · ${row.GioBatDau.slice(0,5)} · ${row.TenPhongKham}`,type:done?'success':'warning',category:'appointment',timestamp:row.Timestamp||'',link:`${row.TrangThaiLich==='Hoàn thành'?'/nurse/history':'/nurse'}?appointmentId=${encodeURIComponent(row.IdChiTietLD.trim())}&profileId=${encodeURIComponent(row.IdHoSoBenhNhan.trim())}`};
  });
}
