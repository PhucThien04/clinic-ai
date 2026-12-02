export interface VitalHistoryPoint {
  NgayLamViec?:string|null; NgayKham?:string|null; IdChiTietLD?:string|null; TrangThaiLich?:string|null;
  HuyetApTamThu?:number|string|null; HuyetApTamTruong?:number|string|null;NhipTim?:number|string|null;
  CanNang?:number|string|null;ChieuCao?:number|string|null;
}
export const vitalSeries = [{key:'HuyetApTamThu',label:'Huyết áp tâm thu',unit:'mmHg',low:90,high:140,color:'stroke-sky-600'},
  {key:'HuyetApTamTruong',label:'Huyết áp tâm trương',unit:'mmHg',low:60,high:90,color:'stroke-teal-600'},
  {key:'NhipTim',label:'Nhịp tim',unit:'lần/phút',low:60,high:100,color:'stroke-amber-600'}] as const;
export const vitalNumber=(value:unknown)=>value===null||value===undefined||value===''?null:Number.isFinite(Number(value))&&Number(value)>=0?Number(value):null;
export const calculateBMI=(weight:unknown,height:unknown)=>{const w=vitalNumber(weight),h=vitalNumber(height);return w!==null&&h!==null&&w>0&&h>=1?Math.round(w/(h/100)**2*100)/100:null;};
export function buildVitalTimeline(records:VitalHistoryPoint[]) {
  return records.filter(item=>!item.TrangThaiLich||item.TrangThaiLich==='Hoàn thành').map(item=>{
    const raw=item.NgayLamViec||item.NgayKham||'';const date=/^\d{2}\/\d{2}\/\d{4}$/.test(raw)?raw.split('/').reverse().join('-'):raw.slice(0,10);
    return {...item,date,bmi:calculateBMI(item.CanNang,item.ChieuCao)};
  }).filter(item=>/^\d{4}-\d{2}-\d{2}$/.test(item.date)).sort((a,b)=>a.date.localeCompare(b.date)||(a.IdChiTietLD||'').localeCompare(b.IdChiTietLD||''));
}
