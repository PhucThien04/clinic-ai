import {usePublicEvents} from '../../../hooks/usePublicCatalog';
import {PaginationControls} from '../../../components/management/PaginationControls';
import {getClinicDisplay} from '../../../utils/clinicDisplay';
import {formatDateTime} from '../../../utils/dateUtils';
import {PublicEventCard} from '../../../components/management/PublicEventCard';
export default function EventsPage(){
  const home=usePublicEvents();const clinic=getClinicDisplay(home.clinicInfo);
  return <div className="space-y-8"><header className="rounded-3xl bg-blue-900 p-7 text-white sm:p-10"><p className="text-sm font-semibold text-sky-200">{clinic.name}</p><h1 className="mt-3 text-3xl font-extrabold">Sự kiện & Ưu đãi</h1><p className="mt-3 leading-7 text-sky-100">Khám phá chương trình đang được phòng khám công bố và liên hệ để biết điều kiện áp dụng.</p></header>
    {home.error&&<p role="alert" className="rounded-xl bg-amber-50 p-4 text-amber-900">{home.error}</p>}
    <div id={home.pagination.listId} className="scroll-mt-28">
    {home.loading?<p role="status">Đang tải sự kiện...</p>:!home.events.length?<p className="rounded-xl border border-slate-200 bg-white p-8 text-slate-500">Chưa có sự kiện được công bố.</p>:<div className="space-y-5">{home.pagination.items.map(event=>{
      const start=formatDateTime(event.ThoiGianBatDau),end=formatDateTime(event.ThoiGianKetThuc);
      return <PublicEventCard key={event.IdSuKien} targetId={event.IdSuKien} highlightClassName={home.notification.className(event.IdSuKien)} event={event} timeLabel={start&&end?`Từ ${start} đến ${end}`:start?`Từ ${start}`:end?`Đến ${end}`:'Liên hệ để biết thời gian áp dụng'} actionLabel={home.canBook?'Tham gia ngay':'Xem chương trình'} onAction={()=>home.handleEvent(event.TieuDe)}/>;
    })}</div>}
    <PaginationControls {...home.pagination}/>
    </div>
  </div>;
}
