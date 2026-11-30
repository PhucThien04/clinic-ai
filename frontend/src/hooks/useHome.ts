import {useEffect,useState} from 'react';
import type {FocusEvent} from 'react';
import {useNavigate,useLocation} from 'react-router-dom';
import {useClinic} from './useClinic';
import {useCurrentUser} from './useCurrentUser';
import {getActorWorkspace} from '../utils/managementConfig';
import {bookingLink,loginForBooking} from '../utils/bookingIntent';
import {selectHomeServices} from '../utils/homeServices';

const HERO_EVENT_BANNER_LIMIT = 5;

export function useHome({rotateEvents=false}:{rotateEvents?:boolean}={}) {
  const location=useLocation();
  const clinic = useClinic(location.state?.highlightAt?location.key:'');
  const user = useCurrentUser();
  const navigate = useNavigate();
  const [serviceIndex, setServiceIndex] = useState(0);
  const [eventIndex,setEventIndex]=useState(0);
  const [eventHovered,setEventHovered]=useState(false);
  const [eventFocused,setEventFocused]=useState(false);
  const bannerEvents=clinic.events.slice(0,HERO_EVENT_BANNER_LIMIT);
  const eventCount=bannerEvents.length;
  const currentEventIndex=Math.min(eventIndex,Math.max(0,eventCount-1));
  useEffect(()=>{
    if(!rotateEvents||eventCount<2||eventHovered||eventFocused)return;
    const timer=window.setInterval(()=>setEventIndex(index=>(index+1)%eventCount),5000);
    return()=>window.clearInterval(timer);
  },[rotateEvents,eventCount,eventHovered,eventFocused,currentEventIndex]);
  const eventBanner={
    event:bannerEvents[currentEventIndex],index:currentEventIndex,total:eventCount,
    previous:()=>setEventIndex((currentEventIndex-1+eventCount)%eventCount),
    next:()=>setEventIndex((currentEventIndex+1)%eventCount),
    select:(index:number)=>setEventIndex(Math.max(0,Math.min(eventCount-1,index))),
    pauseHover:()=>setEventHovered(true),resumeHover:()=>setEventHovered(false),
    pauseFocus:()=>setEventFocused(true),
    resumeFocus:(event:FocusEvent<HTMLElement>)=>{if(!event.currentTarget.contains(event.relatedTarget))setEventFocused(false);},
    paused:eventHovered||eventFocused,
  };
  const homeServices=selectHomeServices(clinic.services);
  const totalSlides = Math.max(1, Math.ceil(homeServices.length / 4));
  const currentSlide = Math.min(serviceIndex, totalSlides - 1);
  const serviceImage=clinic.services.find(service=>service.HinhAnh);
  const eventImage=clinic.events.find(event=>event.HinhAnh);
  const showcase=serviceImage?{src:serviceImage.HinhAnh,title:serviceImage.TenDichVu}
    :eventImage?{src:eventImage.HinhAnh,title:eventImage.TieuDe}:null;
  const handleBooking = (defaultReason = 'Đăng ký khám tổng quát') => {
    if (!user) navigate(loginForBooking(bookingLink(defaultReason)));
    else if (user.VaiTro === 'Bệnh nhân') navigate('/patient-appointments', {state: {defaultReason}});
    else navigate(getActorWorkspace(user.VaiTro)?.path || '/profile');
  };
  return {...clinic, canBook: !user || user.VaiTro === 'Bệnh nhân', handleBooking, currentSlide, totalSlides,
    showcase,eventBanner,
    handleEvent: (title: string) => {
      if (user && user.VaiTro !== 'Bệnh nhân') navigate('/su-kien');
      else handleBooking(`Tham gia sự kiện: ${title}`);
    },
    visibleServices: homeServices.slice(currentSlide * 4, (currentSlide + 1) * 4),
    nextServices: () => setServiceIndex((currentSlide + 1) % totalSlides),
    previousServices: () => setServiceIndex((currentSlide - 1 + totalSlides) % totalSlides)};
}
