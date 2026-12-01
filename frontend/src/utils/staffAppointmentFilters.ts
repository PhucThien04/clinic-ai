import type {ManagedAppointment} from '../services/staffService';
import {normalizeClinicalSearch} from './clinicalExamUtils';

export const staffAppointmentStatuses=[{value:'',label:'Tất cả'},{value:'Đã đặt',label:'Chờ duyệt'},{value:'Đã xác nhận',label:'Đã xác nhận'},{value:'Đang khám',label:'Đang khám'},{value:'Hoàn thành',label:'Hoàn thành'},{value:'Đã hủy',label:'Đã hủy'}];

export function staffAppointmentView(rows:ManagedAppointment[],date:string,search:string,status:string) {
  const keyword=normalizeClinicalSearch(search);
  const searched=rows.filter(row=>(!date||row.NgayLamViec.split('T')[0]===date)&&normalizeClinicalSearch(`${row.TenBenhNhan||''} ${row.IdHoSoBenhNhan} ${row.SoDienThoai||''}`).includes(keyword));
  const counts=Object.fromEntries(staffAppointmentStatuses.map(item=>[item.value,searched.filter(row=>!item.value||row.TrangThai===item.value).length]));
  const items=searched.filter(row=>!status||row.TrangThai===status).sort((a,b)=>Number(b.TrangThai==='Đã đặt')-Number(a.TrangThai==='Đã đặt')||`${a.NgayLamViec} ${a.GioBatDau}`.localeCompare(`${b.NgayLamViec} ${b.GioBatDau}`)||a.IdChiTietLD.localeCompare(b.IdChiTietLD));
  return {items,counts};
}
