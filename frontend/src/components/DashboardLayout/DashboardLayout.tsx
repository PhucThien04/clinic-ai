import {ClinicLogo} from '../common/ClinicLogo';
import {useDashboardMenu} from '../../hooks/useDashboardMenu';
import {UserAvatar} from '../management/MediaImage';
import {useCurrentUser} from '../../hooks/useCurrentUser';
import type {ReactNode} from 'react';
import {Link,Navigate,useNavigate,useLocation} from 'react-router-dom';
import {CalendarDays,LayoutDashboard,Menu,X,LogOut,Home,Users,Calendar,FileText,HeartPulse,Stethoscope,Building2} from 'lucide-react';
import {authService} from '../../services/authService';
import {getActorNavigation,getActorWorkspace,isInternalStaffRole} from '../../utils/managementConfig';
import {NotificationBell} from '../notifications/NotificationBell';

const icons={calendarDays:CalendarDays,overview:LayoutDashboard,calendar:Calendar,file:FileText,users:Users,clinic:Building2,nurse:HeartPulse,doctor:Stethoscope};
export default function DashboardLayout({children}:{children:ReactNode}){
  const navigate=useNavigate();const location=useLocation();const user=useCurrentUser();
  const {drawerRef,buttonRef,...menu}=useDashboardMenu();
  if(!user)return <Navigate to="/login" replace/>;
  const internal=isInternalStaffRole(user.VaiTro);
  const workspace=getActorWorkspace(user.VaiTro);
  const navigation=getActorNavigation(user.VaiTro);
  return <div className="flex min-h-screen bg-slate-50">
    {menu.open&&<button type="button" onClick={menu.close} aria-label="Đóng menu" className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden"/>}
    <aside id="dashboard-navigation" ref={drawerRef} className={`fixed inset-y-0 left-0 z-50 ${menu.open?'flex':'hidden'} h-screen w-65 shrink-0 flex-col border-r border-slate-200 bg-white lg:sticky lg:top-0 lg:z-auto lg:flex`}>
      <div className="shrink-0 border-b border-slate-200 p-5"><button type="button" onClick={menu.close} aria-label="Đóng menu" className="mb-3 rounded-lg p-2 text-slate-600 lg:hidden"><X size={20}/></button><Link to={internal?workspace?.path||'/profile':'/'} onClick={menu.close} className="flex items-center gap-2.5 font-extrabold text-slate-900 no-underline"><ClinicLogo/>HỆ THỐNG Y TẾ</Link></div>
      <nav onClick={menu.close} className="min-h-0 flex-1 space-y-2 overflow-y-auto p-5" aria-label="Không gian làm việc">
        {!internal&&(<Link to="/" className="flex items-center gap-3 rounded-lg px-3.5 py-2.5 font-semibold text-slate-500 no-underline hover:bg-slate-50"><Home size={18}/>Về trang chủ</Link>)}
        {navigation.group&&<p className="pb-1 pt-5 text-[11px] font-bold uppercase tracking-wide text-slate-400">{navigation.group}</p>}
        {navigation.items.map(item=>{
          const Icon=icons[item.icon];
          return <Link key={item.path} to={item.path} aria-current={location.pathname===item.path?'page':undefined}
            className={`flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-semibold no-underline ${location.pathname===item.path?'bg-sky-100 text-sky-600':'text-slate-500 hover:bg-slate-50'}`}><Icon size={18}/>{item.label}</Link>;
        })}
      </nav>
      <div className="shrink-0 border-t border-slate-200 bg-white p-5">
        <div className="relative mb-3 flex items-center justify-between gap-2">
        <Link to="/profile" className="flex min-w-0 flex-1 items-center gap-2.5 no-underline"><UserAvatar src={user.AnhDaiDien} name={user.HoTen}/>
          <div className="min-w-0"><p className="truncate text-sm font-bold text-slate-800">{user.HoTen}</p><p className="text-xs text-slate-500">Xem hồ sơ cá nhân</p></div></Link>
        <NotificationBell placement="sidebar"/>
        </div>
        <button type="button" onClick={()=>{authService.logout();navigate('/login');}} className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-red-50 p-2.5 text-sm font-semibold text-red-500"><LogOut size={16}/>Đăng xuất</button>
      </div>
    </aside>
    <main className="min-w-0 flex-1 p-4 sm:p-6 xl:px-10 xl:py-8"><button ref={buttonRef} type="button" onClick={menu.show} aria-label="Mở menu chức năng" aria-controls="dashboard-navigation" aria-expanded={menu.open} className="mb-5 inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-sky-700 lg:hidden"><Menu size={20}/>Menu</button>{children}</main>
  </div>;
}
