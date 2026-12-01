import type {ManagedAppointment,WorkSchedule} from '../services/staffService';
import {normalizeClinicalSearch} from './clinicalExamUtils';

export const staffAppointmentStatuses=[{value:'',label:'Tất cả'},{value:'Đã đặt',label:'Chờ duyệt'},{value:'Đã xác nhận',label:'Đã xác nhận'},{value:'Đang khám',label:'Đang khám'},{value:'Hoàn thành',label:'Hoàn thành'},{value:'Đã hủy',label:'Đã hủy'}];

export function staffAppointmentView(rows:ManagedAppointment[],date:string,search:string,status:string) {
  const keyword=normalizeClinicalSearch(search);
  const searched=rows.filter(row=>(!date||row.NgayLamViec.split('T')[0]===date)&&normalizeClinicalSearch(`${row.TenBenhNhan||''} ${row.IdHoSoBenhNhan} ${row.SoDienThoai||''}`).includes(keyword));
  const counts=Object.fromEntries(staffAppointmentStatuses.map(item=>[item.value,searched.filter(row=>!item.value||row.TrangThai===item.value).length]));
  const items=searched.filter(row=>!status||row.TrangThai===status).sort((a,b)=>Number(b.TrangThai==='Đã đặt')-Number(a.TrangThai==='Đã đặt')||(b.ThoiDiemDat||'').localeCompare(a.ThoiDiemDat||'')||b.IdChiTietLD.localeCompare(a.IdChiTietLD));
  return {items,counts};
}

export function staffScheduleView(rows:WorkSchedule[],date:string,search:string,doctorIds:string[]) {
  const keyword=normalizeClinicalSearch(search);
  return rows.filter(row=>row.NgayLamViec===date&&(!doctorIds.length||doctorIds.includes(row.IdBacSi))&&normalizeClinicalSearch(`${row.TenBacSi} ${row.IdLichLamViec} ${row.GhiChu||''}`).includes(keyword))
    .sort((a,b)=>a.GioBatDau.localeCompare(b.GioBatDau)||a.TenBacSi.localeCompare(b.TenBacSi));
}
