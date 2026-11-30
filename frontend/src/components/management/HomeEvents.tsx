import {Link} from 'react-router-dom';
import {ArrowRight,CalendarDays} from 'lucide-react';
import type {EventItem} from '../../services/clinicService';
import {eventTimeLabel} from '../../utils/eventDisplay';
import {MediaImage} from './MediaImage';
import {PublicEventCard} from './PublicEventCard';
import {PublicSectionHeading} from './PublicSectionHeading';

export function HomeEvents({events,canBook,onAction}:{events:EventItem[];canBook:boolean;onAction:(title:string)=>void}) {
  if(!events.length)return null;
  const featured=events[0];
  return <section aria-labelledby="home-events-title"><PublicSectionHeading id="home-events-title">Tin tức & Sự kiện</PublicSectionHeading>
    {events.length===1?<PublicEventCard event={featured} timeLabel={eventTimeLabel(featured)} actionLabel={canBook?'Nhận ưu đãi ngay':'Xem sự kiện'} onAction={()=>onAction(featured.TieuDe)}/>:<div className="grid gap-8 lg:grid-cols-12">
      <article className="min-w-0 lg:col-span-7"><MediaImage src={featured.HinhAnh} alt={featured.TieuDe} className="aspect-[16/10] w-full overflow-hidden rounded-2xl" fallback={<CalendarDays size={40}/>}/><p className="mt-4 text-sm text-slate-500">{eventTimeLabel(featured)}</p><h3 className="mt-2 break-words text-xl font-bold text-[#062451]"><button type="button" onClick={()=>onAction(featured.TieuDe)} className="text-left hover:text-sky-700">{featured.TieuDe}</button></h3><p className="mt-3 whitespace-pre-line break-words leading-7 text-slate-600">{featured.NoiDung}</p><button type="button" onClick={()=>onAction(featured.TieuDe)} className="mt-5 inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2.5 font-semibold text-white hover:bg-sky-700">{canBook?'Đặt lịch tham gia':'Xem sự kiện'}<ArrowRight size={16}/></button></article>
      <div className="min-w-0 lg:col-span-5"><div className="space-y-5">{events.slice(1,5).map(event=><article key={event.IdSuKien} className="flex items-start gap-4 border-b border-slate-200 pb-4 last:border-b-0"><MediaImage src={event.HinhAnh} alt={event.TieuDe} className="h-20 w-24 shrink-0 overflow-hidden rounded-xl sm:w-32" fallback={<CalendarDays size={24}/>}/><div className="min-w-0"><h3><button type="button" onClick={()=>onAction(event.TieuDe)} className="line-clamp-2 break-words text-left font-bold text-slate-900 hover:text-sky-700">{event.TieuDe}</button></h3><p className="mt-2 text-xs leading-5 text-slate-500">{eventTimeLabel(event)}</p></div></article>)}</div><Link to="/su-kien" className="mt-6 inline-flex items-center gap-2 font-semibold text-sky-700 hover:text-sky-800">Xem tất cả sự kiện<ArrowRight size={17}/></Link></div>
    </div>}
  </section>;
}
