import {Link} from 'react-router-dom';
import {ArrowRight, CalendarDays, ChevronLeft, ChevronRight, Clock, Heart, MapPin, PhoneCall, Stethoscope, ShieldCheck,FolderHeart,Sparkles,ReceiptText} from 'lucide-react';
import {HomeEvents} from '../../components/management/HomeEvents';
import {PublicSectionHeading} from '../../components/management/PublicSectionHeading';
import {MediaImage} from '../../components/management/MediaImage';
import {useHome} from '../../hooks/useHome';
import {formatServicePrice, getClinicDisplay} from '../../utils/clinicDisplay';

export default function Home() {
  const home = useHome();
  const clinic = getClinicDisplay(home.clinicInfo);
  return <div>
    <section className="relative w-full overflow-hidden bg-linear-to-br from-[#041b3d] via-[#09326c] to-[#0d4a9e] text-white">
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-32 h-96 w-96 rounded-full border-40 border-white/5"/>
      <div aria-hidden="true" className="pointer-events-none absolute left-0 top-12 h-80 w-80 rounded-full bg-sky-400/15 blur-3xl"/>
      <div aria-hidden="true" className="pointer-events-none absolute right-20 top-12 h-64 w-64 rounded-full bg-amber-300/15 blur-3xl"/>
      <div className={`relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.2fr_0.8fr]`}>
        <div className="min-w-0">
          <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-amber-300/40 bg-amber-400/15 px-4 py-2 text-xs font-semibold text-amber-200"><Heart size={15}/>Chăm sóc nụ cười, đồng hành cùng bạn</span>
          <p className="mb-3 text-sm font-semibold tracking-wide text-sky-100">{clinic.name}</p>
          <h1 className="max-w-2xl text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">Chăm sóc nụ cười.<br/><span className="text-amber-300">Đồng hành từng bước.</span></h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-sky-50">{clinic.description}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button type="button" onClick={() => home.handleBooking()} className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-6 py-3 font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-red-700"><CalendarDays size={19}/>{home.canBook?'Đặt lịch hẹn ngay':'Vào không gian làm việc'}</button>
            <Link to="/dich-vu" className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3 font-semibold text-white transition hover:bg-white/20">Khám phá dịch vụ<ArrowRight size={18}/></Link>
          </div>
        </div>
        <div className="min-w-0 rounded-2xl border border-white/20 bg-white/10 p-6 backdrop-blur-sm">
          <div className="mb-8 flex flex-col items-center gap-4 text-center"><span className="flex h-20 w-20 rotate-45 items-center justify-center rounded-2xl border border-amber-300/60 bg-amber-300/10 shadow-lg shadow-amber-300/10"><ShieldCheck size={44} className="-rotate-45 text-amber-300"/></span><p className="mt-2 min-w-0 w-full break-words text-lg font-bold text-amber-200">{clinic.name}</p></div>
          <div className="mb-6 flex items-center gap-3"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-sky-600"><PhoneCall size={23}/></span><div className="min-w-0"><p className="text-sm text-sky-100">Liên hệ phòng khám</p><a href={clinic.phoneHref} className="block min-w-0 break-words text-2xl font-bold text-white">{clinic.phone}</a></div></div>
          <div className="space-y-4 border-t border-white/20 pt-5 text-sm">
            <p className="flex items-start gap-3"><Clock size={18} className="shrink-0"/><span className="min-w-0 break-words"><span className="block text-sky-100">Giờ làm việc</span><strong className="mt-1 block text-base">{clinic.hours}</strong></span></p>
            <p className="flex items-start gap-3 leading-6"><MapPin size={18} className="mt-1 shrink-0"/><span className="min-w-0 break-words">{clinic.address}</span></p>
            <p className="rounded-xl bg-white/10 p-3 leading-6 text-sky-50">Đặt lịch trước để phòng khám sắp xếp thời gian tiếp đón và tư vấn cho bạn.</p>
          </div>
        </div>
      </div>
    </section>

    <section className="bg-white"><div className="mx-auto max-w-7xl px-4 py-14 sm:px-6"><div className="grid gap-10 lg:grid-cols-12 lg:items-center">
      <div className="min-w-0 lg:col-span-6"><h2 className="break-words text-3xl font-extrabold text-[#062451]">Về {clinic.name}</h2><p className="mt-5 whitespace-pre-line break-words leading-7 text-slate-600">{clinic.description}</p><ul className="mt-6 space-y-3">{home.services.length?home.services.slice(0,5).map(service=><li key={service.IdDichVu}><Link to="/dich-vu" className="inline-flex items-start gap-3 font-semibold text-[#062451] hover:text-sky-700"><ArrowRight size={19} className="mt-0.5 shrink-0 text-orange-500"/><span>{service.TenDichVu}</span></Link></li>):<><li><Link to="/dich-vu" className="inline-flex items-center gap-3 font-semibold text-[#062451]"><ArrowRight size={19} className="text-orange-500"/>Khám phá dịch vụ</Link></li><li><Link to="/su-kien" className="inline-flex items-center gap-3 font-semibold text-[#062451]"><ArrowRight size={19} className="text-orange-500"/>Sự kiện & Ưu đãi</Link></li></>}</ul></div>
      <figure className="min-w-0 overflow-hidden rounded-2xl border-4 border-sky-600 bg-slate-900 shadow-xl lg:col-span-6"><MediaImage src={home.showcase?.src} alt={home.showcase?.title||'Thông tin phòng khám đang cập nhật'} className="aspect-[16/10] w-full" fallback={<Stethoscope size={48}/>}/><figcaption className="p-5 text-sm leading-6 text-white">Đặt lịch chủ động → Thăm khám, tư vấn trực tiếp → Theo dõi hồ sơ và tái khám theo hướng dẫn của bác sĩ.</figcaption></figure>
    </div></div></section>

    <div className={`mx-auto max-w-7xl space-y-14 px-4 py-12 sm:space-y-16 sm:px-6 sm:py-16`}>
    {home.error && <p role="alert" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">{home.error} Bạn vẫn có thể liên hệ phòng khám để được hỗ trợ.</p>}

    <section className="rounded-3xl border border-slate-200 bg-slate-50 p-6 sm:p-8"><PublicSectionHeading>Trải nghiệm chăm sóc</PublicSectionHeading>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{[
        {icon:ShieldCheck,title:'Vô trùng an toàn',text:'Trao đổi trực tiếp với phòng khám về quy trình vô trùng và chuẩn bị trước thủ thuật.'},
        {icon:FolderHeart,title:'Hồ sơ điện tử gia đình',text:'Quản lý hồ sơ của bạn, người thân và theo dõi từng lượt khám.'},
        {icon:Sparkles,title:'Hỗ trợ sàng lọc lâm sàng',text:'Trợ lý AI hỗ trợ bác sĩ tổng hợp dữ liệu; quyết định điều trị thuộc về bác sĩ.'},
        {icon:ReceiptText,title:'Chi phí minh bạch',text:'Xem giá dịch vụ niêm yết và trao đổi kế hoạch chăm sóc trước khi đặt lịch.'},
      ].map(item=><article key={item.title}><item.icon size={26} className="mb-3 text-teal-600"/><h3 className="font-bold text-blue-900">{item.title}</h3><p className="mt-2 text-sm leading-6 text-slate-500">{item.text}</p></article>)}</div>
      <ol className="mt-7 grid gap-3 border-t border-slate-200 pt-6 text-sm sm:grid-cols-3">{['Chọn dịch vụ & đặt lịch','Thăm khám & tư vấn trực tiếp','Theo dõi hồ sơ & tái khám'].map((step,index)=><li key={step} className="flex items-center gap-3"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sky-50 font-bold text-sky-700">{index+1}</span><span className="font-semibold text-slate-700">{step}</span></li>)}</ol>
    </section>

    <section aria-labelledby="home-services-title">
      <PublicSectionHeading id="home-services-title">Dịch vụ nha khoa</PublicSectionHeading>
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <p className="text-sm leading-6 text-slate-500">Tìm hiểu dịch vụ và chi phí trước khi đặt lịch thăm khám.</p>
        <Link to="/dich-vu" className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-sky-600 hover:text-sky-700">Xem tất cả dịch vụ<ArrowRight size={17}/></Link>
      </div>
      {home.loading ? <p role="status" className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-500">Đang tải danh mục dịch vụ...</p> : !home.services.length ? <p className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-500">Danh mục dịch vụ đang được cập nhật. Vui lòng liên hệ phòng khám để được tư vấn.</p> : <>
        <div className="grid auto-rows-fr gap-5 sm:grid-cols-2 xl:grid-cols-4" aria-live="polite">
          {home.visibleServices.map(service => <article key={service.IdDichVu} className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
            <MediaImage src={service.HinhAnh} alt={service.TenDichVu} className="aspect-[16/10] w-full" fallback={<Stethoscope size={36}/>}/>
            <div className="flex flex-1 flex-col p-5"><h3 className="min-h-14 text-lg font-bold leading-7 text-slate-900">{service.TenDichVu}</h3><p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-500">{service.MoTa || 'Liên hệ phòng khám để được tư vấn chi tiết về dịch vụ.'}</p>
              <div className="mt-auto pt-5"><div className="mb-4 border-t border-slate-100 pt-4"><p className="text-xs text-slate-500">Chi phí tham khảo</p><p className="mt-1 break-words text-lg font-bold text-teal-700">{formatServicePrice(service.Gia)}</p></div>
                {home.canBook ? <button type="button" onClick={() => home.handleBooking(`Đăng ký dịch vụ: ${service.TenDichVu}`)} className="w-full rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-700">Đặt lịch dịch vụ</button> : <Link to="/dich-vu" className="block rounded-xl bg-sky-50 px-4 py-2.5 text-center text-sm font-semibold text-sky-600 hover:bg-sky-100">Xem dịch vụ</Link>}
              </div>
            </div>
          </article>)}
        </div>
        {home.totalSlides > 1 && <div className="mt-6 flex items-center justify-center gap-4"><button type="button" onClick={home.previousServices} aria-label="Dịch vụ trước" className="rounded-full border border-slate-200 bg-white p-2.5 text-sky-600 hover:bg-sky-50"><ChevronLeft size={20}/></button><span className="text-sm text-slate-500">{home.currentSlide + 1} / {home.totalSlides}</span><button type="button" onClick={home.nextServices} aria-label="Dịch vụ tiếp theo" className="rounded-full border border-slate-200 bg-white p-2.5 text-sky-600 hover:bg-sky-50"><ChevronRight size={20}/></button></div>}
      </>}
    </section>

    <HomeEvents events={home.events} canBook={home.canBook} onAction={home.handleEvent}/>
    </div>
  </div>;
}
