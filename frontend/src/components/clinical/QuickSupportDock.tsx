import {createPortal} from 'react-dom';
import {Link} from 'react-router-dom';
import {CalendarDays,MessageCircle,Phone,ReceiptText} from 'lucide-react';
import {useQuickSupport} from '../../hooks/useQuickSupport';
export function QuickSupportDock(){
  const support=useQuickSupport();if(!support.allowed)return null;
  return createPortal(<aside aria-label="Hỗ trợ nhanh" className="fixed right-3 top-1/2 z-30 hidden w-40 -translate-y-1/2 flex-col overflow-hidden rounded-2xl border border-orange-500/30 bg-[#141923]/95 text-white shadow-2xl xl:flex print:hidden">
    <header className="bg-linear-to-r from-orange-600 to-red-600 px-3.5 py-2.5"><h2 className="text-sm font-bold">Hỗ trợ trực tuyến</h2><p className="mt-1 text-xs leading-5 text-orange-50">{support.clinic.hours}</p></header>
    <button type="button" onClick={support.book} className="flex flex-col items-center gap-2 border-b border-white/10 bg-white/5 px-3 py-4 text-xs font-semibold hover:bg-white/15"><CalendarDays size={22}/>Đặt lịch hẹn</button>
    <button type="button" onClick={support.openAI} className="flex flex-col items-center gap-2 border-b border-white/10 bg-white/5 px-3 py-4 text-xs font-semibold hover:bg-white/15"><MessageCircle size={22}/>Tư vấn AI 24/7</button>
    <Link to="/dich-vu" className="flex flex-col items-center gap-2 border-b border-white/10 bg-white/5 px-3 py-4 text-xs font-semibold hover:bg-white/15"><ReceiptText size={22}/>Bảng giá dịch vụ</Link>
    <a href={support.clinic.phoneHref} title={support.clinic.phone} className="flex flex-col items-center gap-2 bg-white/5 px-3 py-4 text-xs font-semibold hover:bg-white/15"><Phone size={22}/>Gọi Hotline</a>
  </aside>,document.body);
}
