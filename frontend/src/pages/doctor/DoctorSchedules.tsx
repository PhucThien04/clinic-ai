import {RefreshCw} from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout/DashboardLayout';
import {ShiftRequestsPanel} from '../../components/management/ShiftRequestsPanel';
import {useDoctorSchedules} from '../../hooks/useDoctorSchedules';
export default function DoctorSchedules(){
  const state=useDoctorSchedules();
  return <DashboardLayout><div className="mx-auto max-w-7xl space-y-5">
    <h1 className="text-2xl font-bold text-slate-900">Lịch làm việc</h1>
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
      {['today','custom'].map(mode=><button type="button" key={mode} aria-pressed={state.mode===mode} onClick={()=>state.setMode(mode)} className={`rounded-lg px-3 py-2 text-sm ${state.mode===mode?'bg-sky-600 text-white':'bg-slate-100 text-slate-700'}`}>{mode==='today'?'Hôm nay':'Chọn ngày'}</button>)}
      {state.mode==='custom'&&<input aria-label="Ngày làm việc" type="date" value={state.date} onChange={event=>state.setDate(event.target.value)} className="rounded-lg border border-slate-200 p-2"/>}
      <button type="button" aria-pressed={state.mode==='all'} onClick={()=>state.setMode('all')} className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-sky-700">Tất cả ca</button>
      <select aria-label="Trạng thái yêu cầu" value={state.status} onChange={event=>state.setStatus(event.target.value)} className="rounded-lg border border-slate-200 p-2"><option value="">Tất cả yêu cầu</option><option value="pending">Chờ duyệt</option><option value="approved">Đã duyệt</option><option value="rejected">Từ chối</option></select>
      <button type="button" disabled={state.loading} onClick={()=>void state.load()} aria-label="Tải lại lịch làm việc" className="rounded-lg border border-slate-200 bg-white p-2.5 text-sky-600 hover:bg-sky-50 disabled:opacity-60"><RefreshCw size={18} className={state.loading?'animate-spin':''}/></button>
      {state.loading&&<span role="status" className="text-xs text-slate-500">Đang tải lịch làm việc...</span>}
    </div>
    {state.error&&<p role="alert" className="text-amber-800">{state.error}</p>}
    <ShiftRequestsPanel rows={state.rows} doctor onSaved={state.load}/>
  </div></DashboardLayout>;
}