import {Link} from 'react-router-dom';
import {RefreshCw,ArrowRight} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout/DashboardLayout';
import {useOverview} from '../hooks/useOverview';
export default function Overview(){
  const {data,error,loading,refresh}=useOverview();
  return <DashboardLayout><div className="mx-auto max-w-7xl space-y-6"><header className="flex items-center justify-between gap-4"><div><h1 className="text-2xl font-bold text-slate-900">Tổng quan</h1><p className="mt-2 text-sm text-slate-500">Số liệu theo phạm vi công việc của bạn, giờ Việt Nam.</p></div><button type="button" onClick={refresh} disabled={loading} aria-label="Tải lại tổng quan" className="rounded-lg border border-slate-200 bg-white p-3 text-sky-600"><RefreshCw size={18} className={loading?'animate-spin':''}/></button></header>
    {loading&&<p role="status" className="text-sky-600">Đang tải tổng quan...</p>}{error&&<p role="alert" className="rounded-xl bg-amber-50 p-4 text-amber-800">{error}</p>}
    {data&&<><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{data.metrics.map(metric=><article key={metric.label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">{metric.label}</p><p className="mt-3 text-3xl font-bold text-teal-600">{metric.value}</p></article>)}</div><section className="rounded-xl border border-slate-200 bg-white p-5"><div className="flex items-center justify-between gap-3"><h2 className="font-bold text-slate-900">{data.listTitle}</h2><Link to={data.shortcut} className="inline-flex items-center gap-2 text-sm font-semibold text-sky-600">Mở không gian làm việc<ArrowRight size={16}/></Link></div><div className="mt-4 divide-y divide-slate-100">{data.items.map(item=><Link key={item.id} to={item.link} className="block rounded-lg p-3 hover:bg-sky-50"><strong className="text-slate-900">{item.title}</strong><p className="mt-1 text-sm text-slate-500">{item.subtitle}</p></Link>)}</div>{!data.items.length&&<p className="mt-4 text-sm text-slate-500">Không có mục cần xử lý trong danh sách này.</p>}</section></>}
  </div></DashboardLayout>;
}
