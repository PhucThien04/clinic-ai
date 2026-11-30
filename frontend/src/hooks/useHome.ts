import {useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {useClinic} from './useClinic';
import {useCurrentUser} from './useCurrentUser';
import {getActorWorkspace} from '../utils/managementConfig';
import {bookingLink,loginForBooking} from '../utils/bookingIntent';
import {selectHomeServices} from '../utils/homeServices';

export function useHome() {
  const clinic = useClinic();
  const user = useCurrentUser();
  const navigate = useNavigate();
  const [serviceIndex, setServiceIndex] = useState(0);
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
    showcase,
    handleEvent: (title: string) => {
      if (user && user.VaiTro !== 'Bệnh nhân') navigate('/su-kien');
      else handleBooking(`Tham gia sự kiện: ${title}`);
    },
    visibleServices: homeServices.slice(currentSlide * 4, (currentSlide + 1) * 4),
    nextServices: () => setServiceIndex((currentSlide + 1) % totalSlides),
    previousServices: () => setServiceIndex((currentSlide - 1 + totalSlides) % totalSlides)};
}
