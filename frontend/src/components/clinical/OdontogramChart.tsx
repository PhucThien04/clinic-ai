import {dentalRows, toothColors, toothStates} from '../../utils/odontogramUtils';
import type {Odontogram} from '../../utils/odontogramUtils';
import {useOdontogramChart} from '../../hooks/useOdontogramChart';

export function OdontogramChart({value,onChange,readOnly=false}:{value:Odontogram;onChange?:(value:Odontogram)=>void;readOnly?:boolean}) {
  const {update,changeMode,dentition,selectedTooth,setSelectedTooth}=useOdontogramChart(value,onChange);
  return <section className="rounded-xl border border-slate-200 bg-white p-4">
    <div className="flex flex-wrap items-center justify-between gap-3"><h3 className="font-bold text-blue-900">Sơ đồ răng FDI</h3>
      {!readOnly&&<select aria-label="Bộ răng" value={dentition} onChange={e=>changeMode(e.target.value as Odontogram['mode'])} className="rounded-lg border border-slate-200 p-2 text-sm"><option value="permanent">32 răng vĩnh viễn</option><option value="primary">20 răng sữa</option></select>}
      {readOnly&&<span className="text-xs text-slate-500">{value.mode==='primary'?'Răng sữa':'Răng vĩnh viễn'}</span>}
    </div>
    <p className="mt-2 text-xs text-slate-500">Hướng nhìn của người khám · bên phải bệnh nhân nằm phía trái sơ đồ.{!readOnly&&' Bấm chọn răng, sau đó chỉnh tình trạng và ghi chú bên dưới.'}</p>
    <svg viewBox="0 -14 640 308" role="group" aria-label="Sơ đồ hai cung hàm" className="my-3 w-full">
      {dentalRows[value.mode].map((row,rowIndex)=>row.map((id,index)=>{
        const x=35+index*(570/(row.length-1)); const center=(row.length-1)/2;
        const curve=55*(1-Math.pow((index-center)/(center+0.5),2)); const y=rowIndex===0?85-curve:180+curve;
        const entry=value.teeth[String(id)]; const status=entry?.status||0;
        return <g key={id} role={readOnly?'img':'button'} tabIndex={readOnly?undefined:0} aria-label={`Răng ${id}: ${toothStates[status]}${entry?.note?`, ${entry.note}`:''}`}
          aria-pressed={readOnly?undefined:selectedTooth===String(id)}
          onClick={readOnly?undefined:()=>setSelectedTooth(String(id))}
          onKeyDown={readOnly?undefined:e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setSelectedTooth(String(id));}}}
          className={readOnly?'':'cursor-pointer outline-sky-600'}>
          <title>{id} · {toothStates[status]}</title><rect x={x-14} y={y-18} width="28" height="36" rx="10" className={`${toothColors[status]} ${!readOnly&&selectedTooth===String(id)?'stroke-sky-600':'stroke-slate-500'}`} strokeWidth={!readOnly&&selectedTooth===String(id)?3:1.5}/>
          <path d={`M${x-8} ${y}h16M${x} ${y-10}v20`} className="stroke-slate-400" fill="none"/><text x={x} y={rowIndex===0?y-25:y+33} textAnchor="middle" fontSize="13" className="fill-slate-700">{id}</text>
        </g>;
      }))}
      <text x="320" y="140" textAnchor="middle" fontSize="12" className="fill-slate-500">Hàm trên / Hàm dưới</text>
    </svg>
    <div className="flex flex-wrap gap-x-3 gap-y-2 text-xs text-slate-600">{toothStates.map((state,index)=><span key={state} className="inline-flex items-center gap-1"><svg width="12" height="12" aria-hidden="true"><rect width="12" height="12" rx="3" className={`${toothColors[index]} stroke-slate-400`}/></svg>{state}</span>)}</div>
    {!readOnly&&!!Object.keys(value.teeth).length&&<div className="mt-3 flex flex-wrap gap-2" aria-label="Răng đã đánh dấu">{Object.entries(value.teeth).map(([id,entry])=><button key={id} type="button" onClick={()=>setSelectedTooth(id)} className="rounded-lg border border-slate-200 px-2 py-1 text-xs text-sky-700 hover:bg-sky-50">Răng {id}: {toothStates[entry.status]}</button>)}</div>}
    <div className="mt-3 space-y-2">{(readOnly?Object.entries(value.teeth):selectedTooth?[[selectedTooth,value.teeth[selectedTooth]||{status:0,note:''}]] as [string,{status:number;note:string}][]:[]).map(([id,entry])=><div key={id} className="flex flex-wrap items-center gap-2 rounded-lg bg-slate-50 p-2 text-sm"><strong>Răng {id}</strong>
      {readOnly?<span>{toothStates[entry.status]}{entry.note?` · ${entry.note}`:''}</span>:<><select aria-label={`Tình trạng răng ${id}`} value={entry.status} onChange={e=>update(id,Number(e.target.value),entry.note)} className="rounded border border-slate-200 p-1">{toothStates.map((state,index)=><option value={index} key={state}>{state}</option>)}</select><input aria-label={`Ghi chú răng ${id}`} value={entry.note} maxLength={24} placeholder="Ghi chú ngắn" onChange={e=>update(id,entry.status,e.target.value)} className="min-w-0 flex-1 rounded border border-slate-200 p-1"/></>}
    </div>)}</div>
  </section>;
}
