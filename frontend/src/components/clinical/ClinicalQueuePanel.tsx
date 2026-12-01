import type { useClinicalQueue } from '../../hooks/useClinicalQueue';
import { formatDate } from '../../utils/dateUtils';
import {RefreshCw,X} from 'lucide-react';
import {IconButton} from '../management/IconButton';

type Props = { state: ReturnType<typeof useClinicalQueue>; selectedId?: string;
  busy?: boolean; onSelect: (id: string) => void };

export function ClinicalQueuePanel({ state, selectedId, busy, onSelect }: Props) {
  return <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 className="font-bold text-slate-900">Danh sách lịch khám</h2>
      <IconButton label="Tải lại" icon={RefreshCw} spinning={state.loadingQueue} onClick={() => void state.refreshQueue()} disabled={state.loadingQueue || busy}/>
    </div>
    <div className="space-y-3">
      <div role="group" aria-label="Phạm vi ngày khám" className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1">{([{value:'today',label:'Hôm nay'},{value:'custom',label:'Chọn ngày'},{value:'all',label:'Tất cả ngày'}] as const).map(mode=><button key={mode.value} type="button" disabled={busy} aria-pressed={state.dateMode===mode.value} onClick={()=>state.setDateMode(mode.value)} className={`rounded-md px-1 py-2 text-xs font-semibold transition disabled:opacity-50 ${state.dateMode===mode.value?'bg-white text-sky-700 shadow-sm':'text-slate-600 hover:bg-white/70'}`}>{mode.label}</button>)}</div>
      {state.dateMode==='custom'&&<label className="block text-xs font-medium text-slate-600">Ngày khám (giờ Việt Nam)<input type="date" value={state.date} required disabled={busy} onChange={event=>{if(event.target.value)state.setDate(event.target.value);}} className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm"/></label>}
      {state.isDoctor&&<div role="group" aria-label="Phạm vi bác sĩ" className="grid grid-cols-2 gap-1 rounded-full border border-slate-200 p-1">{[{mine:true,label:'Ca của tôi',count:state.scopeCounts.mine},{mine:false,label:'Toàn phòng khám',count:state.scopeCounts.clinic}].map(scope=><button type="button" key={scope.label} disabled={busy} aria-pressed={state.onlyMine===scope.mine} onClick={()=>state.setOnlyMine(scope.mine)} className={`rounded-full px-1 py-2 text-[11px] font-semibold disabled:opacity-50 ${state.onlyMine===scope.mine?'bg-teal-600 text-white':'text-slate-600 hover:bg-slate-50'}`}>{scope.label} <span>{scope.count}</span></button>)}</div>}
      <div role="group" aria-label="Trạng thái lượt khám" className="flex flex-wrap gap-2">{state.statusOptions.map(option=><button key={option.value} type="button" aria-pressed={state.statusFilter===option.value} onClick={()=>state.setStatusFilter(option.value)} className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-semibold ${state.statusFilter===option.value?'border-sky-600 bg-sky-600 text-white':'border-slate-200 text-slate-600 hover:bg-sky-50'}`}>{option.label}<span className="rounded-full bg-slate-100 px-1.5 text-[10px] text-slate-700">{state.counts[option.value]}</span></button>)}</div>
      <label className="block text-xs font-medium text-slate-600">Tìm nhanh tên / mã hồ sơ<span className="relative mt-1 block"><input type="text" value={state.search} onChange={event=>state.setSearch(event.target.value)} placeholder="Tên bệnh nhân / mã HS..." className="w-full rounded-lg border border-slate-200 py-2 pl-3 pr-9 text-sm"/>{state.search&&<button type="button" onClick={()=>state.setSearch('')} aria-label="Xóa từ khóa tìm kiếm" className="absolute inset-y-0 right-0 rounded-r-lg px-2 text-slate-500 hover:text-sky-700"><X size={16}/></button>}</span></label>
    </div>
    {state.queueError && <p role="alert" className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{state.queueError}</p>}
    <div className="my-4 flex items-center justify-between gap-2"><p aria-live="polite" className="text-xs text-slate-500">{state.loadingQueue?'Đang tải lịch khám...':`Hiển thị ${state.filteredQueue.length} / ${state.totalQueue} lượt khám`}</p>{(state.hasNarrowingFilters||!state.filteredQueue.length)&&<button type="button" onClick={state.resetFilters} className="shrink-0 text-xs font-semibold text-sky-700 hover:underline">Đặt lại</button>}</div>
    <div className="max-h-[60vh] space-y-3 overflow-y-auto">
      {!state.loadingQueue && !state.queueError && !state.filteredQueue.length
        && <p className="py-6 text-center text-sm text-slate-500">Không có lịch khám phù hợp.</p>}
      {state.filteredQueue.map(item => <button key={item.IdChiTietLD} data-notification-target={item.IdChiTietLD} type="button"
        disabled={busy || state.loadingQueue} onClick={() => onSelect(item.IdHoSoBenhNhan)}
        aria-pressed={item.IdHoSoBenhNhan === selectedId}
        className={`${state.notification.className(item.IdChiTietLD)} w-full rounded-lg border p-3 text-left transition disabled:opacity-50 ${item.IdHoSoBenhNhan === selectedId ? 'border-sky-600 bg-sky-50' : 'border-slate-200 hover:border-sky-400'}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <strong className="text-sm text-slate-900">{item.TenBenhNhan || 'Chưa có tên'}</strong>
          <span className={`rounded-full px-2 py-1 text-[11px] font-semibold ${item.TrangThaiLich === 'Hoàn thành' ? 'bg-teal-50 text-teal-700' : item.DaDoSinhHieu ? 'bg-sky-100 text-sky-700' : 'bg-amber-50 text-amber-800'}`}>
            {item.TrangThaiLich === 'Hoàn thành' ? 'Hoàn thành' : item.TrangThaiLich === 'Đang khám' ? 'Đang khám' : item.DaDoSinhHieu ? 'Đã đo sinh hiệu' : 'Chờ đo sinh hiệu'}
          </span>
        </div>
        <p className="mt-2 text-xs font-semibold text-sky-700">{formatDate(item.NgayLamViec)} · {item.GioBatDau.slice(0, 5)} – {item.GioKetThuc.slice(0, 5)}</p>
        <p className="mt-1 text-xs text-slate-500">{item.IdHoSoBenhNhan}{item.LoaiThongTin === 1 ? ` · ${item.MoiQuanHe || 'Người thân'}` : ' · Bản thân'}</p>
        <p className="mt-2 text-xs text-slate-600">BS. {item.TenBacSi}{item.LaCaCuaToi ? ' · Ca của tôi' : ''}</p>
        <p className="mt-1 text-xs text-slate-600">{item.LiDoKham || 'Chưa ghi lý do khám'}</p>
      </button>)}
    </div>
  </section>;
}
