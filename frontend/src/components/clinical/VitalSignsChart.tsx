import {buildVitalTimeline,vitalNumber,vitalSeries} from '../../utils/vitalChartUtils';
import type {VitalHistoryPoint} from '../../utils/vitalChartUtils';
import {formatDate} from '../../utils/dateUtils';
export function VitalSignsChart({records}:{records:VitalHistoryPoint[]}) {
  const timeline=buildVitalTimeline(records);
  return <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5"><h3 className="font-bold text-blue-900">Theo dõi sinh hiệu qua các lượt khám</h3>
    <p className="text-xs leading-5 text-slate-500">Ngưỡng tham chiếu người lớn, không dùng riêng để chẩn đoán; trẻ em/thai kỳ cần bác sĩ đánh giá riêng. Dữ liệu thiếu giữ khoảng trống, không thay bằng 0.</p>
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">{vitalSeries.map(series=>{
      const values=timeline.map(row=>vitalNumber(row[series.key]));const measured=values.filter((v):v is number=>v!==null);
      if(!measured.length)return <div key={series.key} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"><h4 className="text-sm font-semibold text-slate-700">{series.label} ({series.unit})</h4><p className="flex h-36 items-center justify-center text-sm text-slate-500">Chưa có dữ liệu.</p></div>;
      const max=Math.max(series.high*1.2,...measured)*1.1;const y=(v:number)=>125-v/max*100;const x=(index:number)=>40+index*215/Math.max(1,timeline.length-1);
      return <div key={series.key} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"><h4 className="text-sm font-semibold text-slate-700">{series.label} ({series.unit})</h4><svg viewBox="0 0 300 165" role="img" aria-label={`${series.label}: ${measured.join(', ')} ${series.unit}`} className="h-36 w-full">
        {[series.low,series.high].map(v=><g key={v}><line x1="35" x2="275" y1={y(v)} y2={y(v)} className="stroke-slate-300" strokeDasharray="4 4"/><text x="4" y={y(v)+4} fontSize="11" className="fill-slate-500">{v}</text></g>)}
        {values.map((v,index)=>v===null?null:<g key={index}>{index>0&&values[index-1]!==null&&<line x1={x(index-1)} y1={y(values[index-1]!)} x2={x(index)} y2={y(v)} className={series.color} strokeWidth="2"/>}<circle cx={x(index)} cy={y(v)} r="4" className="fill-sky-700"><title>{formatDate(timeline[index].date)}: {v} {series.unit}</title></circle><text x={x(index)} y={y(v)-9} textAnchor="middle" fontSize="11" className="fill-slate-700">{v}</text>{(index===0||index===timeline.length-1)&&<text x={x(index)} y="155" textAnchor="middle" fontSize="10" className="fill-slate-500">{formatDate(timeline[index].date)}</text>}</g>)}
      </svg></div>;
    })}</div>
    {!!timeline.length&&<details className="text-sm"><summary className="cursor-pointer text-sky-700">Chi tiết theo ngày & BMI</summary><ul className="mt-2 space-y-1">{timeline.map((row,i)=><li key={row.IdChiTietLD||i}>{formatDate(row.date)} · BMI: {row.bmi??'Chưa ghi nhận'}{row.bmi!==null?' kg/m²':''}</li>)}</ul></details>}
  </section>;
}
