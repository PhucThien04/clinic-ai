import {Link} from 'react-router-dom';
import {ArrowRight,CalendarDays,ChevronLeft,ChevronRight,Stethoscope} from 'lucide-react';
import type {useHome} from '../../hooks/useHome';
import {eventTimeLabel} from '../../utils/eventDisplay';
import {MediaImage} from './MediaImage';

export function HeroEventBanner({banner,canBook,onAction}:{banner:ReturnType<typeof useHome>['eventBanner'];canBook:boolean;onAction:(title:string)=>void}) {
  if(!banner.event)return <aside className="min-w-0 overflow-hidden rounded-2xl border border-white/20 bg-white/10 p-6 text-white shadow-xl"><Stethoscope size={48} className="mb-5 text-amber-300"/><p className="text-sm font-semibold text-amber-200">Chăm sóc răng miệng định kỳ</p><h2 className="mt-3 text-2xl font-bold">Chủ động chăm sóc nụ cười</h2><p className="mt-4 leading-7 text-sky-100">Khám phá danh mục dịch vụ và trao đổi trực tiếp với phòng khám để chọn lịch thăm khám phù hợp.</p><Link to="/dich-vu" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-bold text-sky-700 hover:bg-sky-50">Khám phá dịch vụ<ArrowRight size={18}/></Link></aside>;
  const event=banner.event;
  return <section aria-label="Sự kiện & Ưu đãi" aria-roledescription="băng chuyền" onMouseEnter={banner.pauseHover} onMouseLeave={banner.resumeHover} onFocus={banner.pauseFocus} onBlur={banner.resumeFocus} className="min-w-0 overflow-hidden rounded-2xl border border-white/20 bg-white/10 text-white shadow-xl">
    <div className="flex items-center justify-between gap-3 px-5 py-3 text-xs font-bold"><span className="inline-flex items-center gap-2 text-amber-200"><CalendarDays size={16}/>Sự kiện & Ưu đãi</span><span>{banner.index+1} / {banner.total}</span></div>
    <div aria-live={banner.paused?'polite':'off'} aria-atomic="true"><button type="button" onClick={()=>onAction(event.TieuDe)} className="block w-full text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-amber-300">
      <MediaImage src={event.HinhAnh} alt={event.TieuDe} className="aspect-[16/10] w-full" fallback={<CalendarDays size={54}/>}/>
      <div className="min-w-0 space-y-3 p-5"><h2 className="break-words text-xl font-bold text-white">{event.TieuDe}</h2><p className="text-xs leading-5 text-amber-200">{eventTimeLabel(event)}</p><p className="line-clamp-3 break-words text-sm leading-6 text-sky-100">{event.NoiDung}</p><span className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-bold text-white">{canBook?'Nhận ưu đãi & Đặt lịch':'Xem chi tiết'}<ArrowRight size={16}/></span></div>
    </button></div>
    <div className="space-y-4 border-t border-white/15 p-4">{banner.total>1&&<div className="flex items-center justify-between gap-3"><button type="button" onClick={banner.previous} aria-label="Sự kiện trước" className="shrink-0 rounded-full bg-white/10 p-2 hover:bg-white/20"><ChevronLeft size={18}/></button><div className="flex flex-wrap justify-center gap-2">{Array.from({length:banner.total},(_,index)=><button key={index} type="button" onClick={()=>banner.select(index)} aria-label={`Xem sự kiện ${index+1}`} aria-current={index===banner.index?'true':undefined} className={`h-2.5 w-2.5 rounded-full ${index===banner.index?'bg-amber-300':'bg-white/40 hover:bg-white/70'}`}/>)}</div><button type="button" onClick={banner.next} aria-label="Sự kiện tiếp theo" className="shrink-0 rounded-full bg-white/10 p-2 hover:bg-white/20"><ChevronRight size={18}/></button></div>}
      <Link to="/su-kien" className="inline-flex items-center gap-2 text-sm font-semibold text-sky-100 hover:text-white">Xem tất cả sự kiện<ArrowRight size={16}/></Link>
    </div>
  </section>;
}
