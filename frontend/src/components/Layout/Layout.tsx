import type {ReactNode} from 'react';
import {PatientTriageWidget} from '../clinical/PatientTriageWidget';
import {QuickSupportDock} from '../clinical/QuickSupportDock';
import {Link, useLocation, useNavigate} from 'react-router-dom';
import {Activity, LogOut, LogIn, Calendar, FileText, Users, Building2, HeartPulse, Stethoscope, Clock, MapPin, Phone, Mail, ArrowUpRight, Menu, X} from 'lucide-react';
import {UserAvatar} from '../management/MediaImage';
import {NotificationBell} from '../notifications/NotificationBell';
import {useCurrentUser} from '../../hooks/useCurrentUser';
import {useClinic} from '../../hooks/useClinic';
import {usePublicHeader} from '../../hooks/usePublicHeader';
import {authService} from '../../services/authService';
import {getActorWorkspace} from '../../utils/managementConfig';
import {fallbackServices, getClinicDisplay} from '../../utils/clinicDisplay';

const workspaceIcons = {calendar: Calendar, file: FileText, users: Users, clinic: Building2, nurse: HeartPulse, doctor: Stethoscope};

export default function Layout({children}: {children: ReactNode}) {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useCurrentUser();
  const {menuButton, ...header} = usePublicHeader();
  const {clinicInfo, services} = useClinic();
  const clinic = getClinicDisplay(clinicInfo);
  const canBook = !user || user.VaiTro === 'Bệnh nhân';
  const bookingPath = user ? '/patient-appointments' : '/login';
  const workspace = getActorWorkspace(user?.VaiTro);
  const WorkspaceIcon = workspace ? workspaceIcons[workspace.icon] : Calendar;
  const featuredServices = services.length ? services.slice(0, 5).map(service => service.TenDichVu) : fallbackServices;
  const linkClass = (path: string) => `shrink-0 whitespace-nowrap rounded-lg px-2 py-2 text-sm font-semibold transition lg:px-1.5 lg:text-[11px] xl:px-2 xl:text-xs 2xl:px-3 2xl:text-sm ${location.pathname === path ? 'bg-white/15 text-white' : 'text-slate-200 hover:bg-white/10 hover:text-white'}`;

  return <div className="flex min-h-screen flex-col bg-slate-50">
    <div className="bg-[#041b3d] px-4 py-2 text-xs text-slate-100">
      <div className="mx-auto flex max-w-screen-2xl flex-wrap items-center justify-center gap-x-6 gap-y-2 sm:justify-between"><span className="font-semibold">{clinic.name}</span><div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2"><span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-3 py-1 font-bold text-slate-950"><Clock size={13}/>{clinic.hours}</span><a href={clinic.phoneHref} className="inline-flex items-center gap-1.5 font-semibold hover:text-amber-300"><Phone size={13}/>{clinic.phone}</a></div></div>
    </div>
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#062451] text-white shadow-md">
      <div className="relative mx-auto flex max-w-screen-2xl items-center justify-between gap-3 px-3 py-4 xl:gap-4 xl:px-6">
        <Link to="/" onClick={header.closeMenu} aria-label={`${clinic.name} - Trang chủ`} className="flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-extrabold text-white sm:gap-2 sm:text-base lg:text-xs xl:text-sm 2xl:text-base"><Activity size={24} className="shrink-0 text-amber-300"/><span>{clinic.name}</span></Link>
        <button ref={menuButton} type="button" onClick={header.toggleMenu} aria-expanded={header.menuOpen} aria-controls="public-header-menu" aria-label={header.menuOpen ? 'Đóng menu điều hướng' : 'Mở menu điều hướng'} className="shrink-0 rounded-lg p-2 text-white hover:bg-white/10 lg:hidden">{header.menuOpen ? <X size={22}/> : <Menu size={22}/>}</button>
        <div id="public-header-menu" className={`${header.menuOpen ? 'flex' : 'hidden'} absolute inset-x-0 top-full flex-col gap-4 border-b border-white/10 bg-[#062451] p-4 shadow-lg lg:static lg:contents`}>
        <nav aria-label="Điều hướng chính" onClick={header.closeMenu} className="flex flex-col gap-1 whitespace-nowrap lg:flex-row lg:items-center lg:justify-center">
          <Link to="/" className={linkClass('/')}>Trang chủ</Link>
          <Link to="/dich-vu" className={linkClass('/dich-vu')}>Dịch vụ</Link>
          <Link to="/su-kien" className={linkClass('/su-kien')}>Sự kiện & Ưu đãi</Link>
          {workspace && <><span aria-hidden="true" className="mx-1 hidden h-5 w-px shrink-0 bg-white/25 lg:block"/><Link to={workspace.path} className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-teal-500 px-2 py-2 text-sm font-bold text-white transition hover:bg-teal-600 lg:text-[11px] xl:text-xs 2xl:px-3 2xl:text-sm"><WorkspaceIcon size={16}/>{workspace.label}</Link></>}
        </nav>
        <div className="flex shrink-0 flex-wrap items-center gap-2 whitespace-nowrap border-t border-white/10 pt-3 lg:flex-nowrap lg:gap-1.5 lg:border-0 lg:pt-0 xl:gap-2">
          {canBook&&<Link to={bookingPath} className="rounded-lg bg-red-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-red-700 lg:px-2 xl:px-3.5">Đặt hẹn</Link>}
          <a href={clinic.phoneHref} title={clinic.phone} className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600/90 px-3 py-2 text-xs font-bold text-white hover:bg-sky-500 lg:px-2 lg:text-[11px] xl:px-3 xl:text-xs"><Phone size={15}/>{clinic.phoneHref?clinic.phone:'Hotline'}</a>
          {user ? <>
            <Link to="/profile" aria-label="Hồ sơ cá nhân" title={`${user.HoTen} (${user.VaiTro})`} className="inline-flex items-center gap-2 rounded-full px-1 py-1.5 text-xs font-semibold text-white hover:bg-white/10"><UserAvatar src={user.AnhDaiDien} name={user.HoTen} className="h-8 w-8"/><span className="hidden text-left 2xl:block"><span className="block max-w-28 truncate">{user.HoTen}</span><span className="block text-xs font-normal text-slate-300">{user.VaiTro}</span></span></Link>
            <NotificationBell/>
            <button type="button" aria-label="Đăng xuất" onClick={() => {authService.logout(); navigate('/login');}} className="inline-flex items-center gap-1.5 rounded-lg p-2 text-sm font-semibold text-slate-200 hover:bg-white/10 hover:text-white"><LogOut size={18}/><span className="hidden 2xl:inline">Đăng xuất</span></button>
          </> : <Link to="/login" className="inline-flex items-center gap-1.5 rounded-lg px-2 py-2.5 text-xs font-semibold text-white hover:bg-white/10"><LogIn size={17}/><span className="hidden sm:inline">Đăng nhập</span></Link>}
        </div>
        </div>
      </div>
    </header>
    <main className={location.pathname==='/'?'w-full flex-1':`mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:py-10 ${canBook?'xl:pr-48':''}`}>{children}</main>
    <PatientTriageWidget/>
    <QuickSupportDock/>
    <footer className="border-t border-slate-800 bg-slate-900 text-sm text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div><Link to="/" className="flex items-start gap-2 text-lg font-bold text-white"><Activity size={24} className="mt-1 shrink-0 text-sky-400"/>{clinic.name}</Link><p className="mt-4 whitespace-pre-line leading-7 text-slate-400">{clinic.description}</p></div>
        <div><h2 className="mb-5 font-bold text-white">Liên kết nhanh</h2><ul className="space-y-3"><li><Link to="/" className="hover:text-sky-300">Trang chủ</Link></li><li><Link to="/dich-vu" className="hover:text-sky-300">Dịch vụ nha khoa</Link></li><li><Link to="/su-kien" className="hover:text-sky-300">Sự kiện & Ưu đãi</Link></li>{canBook && <li><Link to={bookingPath} className="hover:text-sky-300">Đặt lịch khám</Link></li>}{user?.VaiTro === 'Bệnh nhân' && <li><Link to="/patient-history" className="hover:text-sky-300">Hồ sơ sức khỏe</Link></li>}{user && user.VaiTro !== 'Bệnh nhân' && workspace && <li><Link to={workspace.path} className="hover:text-sky-300">{workspace.label}</Link></li>}</ul></div>
        <div><h2 className="mb-5 font-bold text-white">Dịch vụ nổi bật</h2><ul className="space-y-3">{featuredServices.map((name, index) => <li key={`${name}-${index}`}><Link to="/dich-vu" className="inline-flex items-start gap-2 leading-6 hover:text-sky-300"><ArrowUpRight size={16} className="mt-1 shrink-0 text-teal-400"/>{name}</Link></li>)}</ul></div>
        <div><h2 className="mb-5 font-bold text-white">Liên hệ & Giờ làm việc</h2><address className="space-y-4 not-italic"><p className="flex gap-3 leading-6"><MapPin size={17} className="mt-1 shrink-0 text-sky-400"/>{clinic.address}</p><a href={clinic.phoneHref} className="flex items-center gap-3 hover:text-sky-300"><Phone size={17} className="shrink-0 text-sky-400"/>{clinic.phone}</a><a href={clinic.emailHref} className="flex items-start gap-3 break-all leading-6 hover:text-sky-300"><Mail size={17} className="mt-1 shrink-0 text-sky-400"/>{clinic.email}</a><p className="flex items-center gap-3"><Clock size={17} className="shrink-0 text-teal-400"/>{clinic.hours}</p></address></div>
      </div>
      <div className="border-t border-slate-800 px-6 py-5 text-center text-xs leading-6 text-slate-400">© {new Date().getFullYear()} {clinic.name}. Chăm sóc nụ cười, đồng hành cùng bạn.</div>
    </footer>
  </div>;
}
