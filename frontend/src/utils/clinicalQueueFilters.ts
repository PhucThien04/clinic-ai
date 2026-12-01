import type {ClinicalQueueItem} from '../services/examinationService';
import {normalizeClinicalSearch} from './clinicalExamUtils';

export type ClinicalRoleMode='nurse'|'doctor';
export type ClinicalDateMode='today'|'custom'|'history';
export type ClinicalStatusFilter='all'|'waiting'|'inProgress'|'ready'|'completed';

export function clinicalStatusOptions(role:ClinicalRoleMode) {
  return role==='doctor'
    ? [{value:'all',label:'Tất cả'},{value:'waiting',label:'Chờ khám'},{value:'ready',label:'Đã đo sinh hiệu'},{value:'completed',label:'Hoàn thành'}] as const
    : [{value:'all',label:'Tất cả'},{value:'waiting',label:'Chờ đo sinh hiệu'},{value:'inProgress',label:'Đang khám'},{value:'completed',label:'Hoàn thành'}] as const;
}

export function matchesClinicalStatus(item:ClinicalQueueItem,status:ClinicalStatusFilter,role:ClinicalRoleMode) {
  const completed=item.TrangThaiLich==='Hoàn thành';
  if(item.TrangThaiLich==='Đã hủy')return false;
  if(status==='all')return true;
  if(status==='completed')return completed;
  if(completed)return false;
  if(status==='waiting')return role==='doctor'||!item.DaDoSinhHieu;
  if(status==='ready')return item.DaDoSinhHieu;
  return item.TrangThaiLich==='Đang khám'||item.DaDoSinhHieu;
}

export function clinicalQueueView(queue:ClinicalQueueItem[],role:ClinicalRoleMode,dateMode:ClinicalDateMode,search:string,status:ClinicalStatusFilter) {
  const active=queue.filter(item=>item.TrangThaiLich!=='Đã hủy');
  const scoped=active.filter(item=>(role!=='doctor'||item.LaCaCuaToi)&&(dateMode!=='history'||item.TrangThaiLich==='Hoàn thành'));
  const keyword=normalizeClinicalSearch(search);
  const searched=scoped.filter(item=>normalizeClinicalSearch(`${item.TenBenhNhan||''} ${item.IdHoSoBenhNhan}`).includes(keyword));
  const counts=Object.fromEntries(clinicalStatusOptions(role).map(option=>[option.value,searched.filter(item=>matchesClinicalStatus(item,option.value,role)).length])) as Record<ClinicalStatusFilter,number>;
  const priority=(item:ClinicalQueueItem)=>item.TrangThaiLich==='Hoàn thành'?2:role==='doctor'?(item.DaDoSinhHieu?0:1):(!item.DaDoSinhHieu?0:1);
  const items=searched.filter(item=>matchesClinicalStatus(item,status,role)).sort((a,b)=>dateMode==='history'
    ? `${b.NgayLamViec} ${b.GioBatDau}`.localeCompare(`${a.NgayLamViec} ${a.GioBatDau}`)||b.IdChiTietLD.localeCompare(a.IdChiTietLD)
    : priority(a)-priority(b)||`${a.NgayLamViec} ${a.GioBatDau}`.localeCompare(`${b.NgayLamViec} ${b.GioBatDau}`)||a.IdChiTietLD.localeCompare(b.IdChiTietLD));
  return {items,counts};
}
