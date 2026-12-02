import type {WorkSchedule} from '../services/staffService';
export const shiftStatusLabel={pending:'Chờ duyệt',approved:'Đã duyệt',rejected:'Từ chối'};
export function shiftScheduleView(rows:WorkSchedule[],date:string,status:string){return rows.filter(row=>(!date||row.NgayLamViec===date)&&(!status||row.YeuCauDoiLich?.status===status));}
