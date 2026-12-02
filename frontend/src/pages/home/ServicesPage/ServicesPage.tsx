import {Stethoscope,ArrowRight} from 'lucide-react';
import {usePublicServices} from '../../../hooks/usePublicCatalog';
import {PaginationControls} from '../../../components/management/PaginationControls';
import {MediaImage} from '../../../components/management/MediaImage';
import {getClinicDisplay,formatServicePrice} from '../../../utils/clinicDisplay';
export default function ServicesPage(){
  const home=usePublicServices();const clinic=getClinicDisplay(home.clinicInfo);
  return <div className="space-y-8"><header className="rounded-3xl bg-blue-900 p-7 text-white sm:p-10"><p className="text-sm font-semibold text-sky-200">{clinic.name}</p><h1 className="mt-3 text-3xl font-extrabold">Dịch vụ nha khoa</h1><p className="mt-3 max-w-2xl leading-7 text-sky-100">Tìm hiểu dịch vụ, xem chi phí niêm yết và chọn lịch thăm khám phù hợp với bạn.</p></header>
    {home.error&&<p role="alert" className="rounded-xl bg-amber-50 p-4 text-amber-900">{home.error}</p>}
    <label className="block text-sm font-semibold text-slate-700">Tìm dịch vụ<input type="search" value={home.search} onChange={event=>home.setSearch(event.target.value)} placeholder="Tên hoặc mô tả dịch vụ..." className="mt-2 block w-full rounded-xl border border-slate-200 bg-white p-3 font-normal"/></label>
    <div id={home.pagination.listId} className="scroll-mt-28">
    {home.loading?<p role="status">Đang tải dịch vụ...</p>:!home.pagination.total?<p className="rounded-xl border border-slate-200 bg-white p-8 text-slate-500">Danh mục đang được cập nhật.</p>:<div className="grid auto-rows-fr gap-6 sm:grid-cols-2 lg:grid-cols-3">{home.pagination.items.map(service=><article key={service.IdDichVu} className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-lg">
      <MediaImage src={service.HinhAnh} alt={service.TenDichVu} className="aspect-[16/10] w-full" fallback={<Stethoscope size={32}/>}/><div className="flex flex-1 flex-col p-5"><h2 className="text-xl font-bold text-blue-900">{service.TenDichVu}</h2><p className="mt-3 flex-1 text-sm leading-6 text-slate-500">{service.MoTa||'Liên hệ phòng khám để được tư vấn.'}</p><div className="mt-5 border-t border-slate-200 pt-4"><p className="text-xs text-slate-500">Giá niêm yết</p><strong className="mt-1 block text-xl text-teal-600">{formatServicePrice(service.Gia)}</strong>{home.canBook&&<button type="button" onClick={()=>home.handleBooking(`Đăng ký dịch vụ: ${service.TenDichVu}`)} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sky-700 p-3 font-semibold text-white hover:bg-blue-900">Đặt lịch dịch vụ<ArrowRight size={16}/></button>}</div></div>
    </article>)}</div>}
    <PaginationControls {...home.pagination}/>
    </div>
  </div>;
}
