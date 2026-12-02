import type {WorkSchedule} from '../services/staffService';
export const shiftStatusLabel={pending:'Chờ duyệt',approved:'Đã duyệt',rejected:'Từ chối',cancelled:'Đã hủy'};
export function shiftScheduleView(rows:WorkSchedule[],date:string,status:string){return rows.filter(row=>row.NgayLamViec===date&&(!status||row.YeuCauDoiLich?.status===status));}
export function shiftScheduleDate(rows:WorkSchedule[],targetId:string,fallback:string){return rows.find(row=>row.IdLichLamViec.trim()===targetId.trim())?.NgayLamViec||fallback;}
