import {useNavigate} from 'react-router-dom';
import {useCurrentUser} from './useCurrentUser';
import {useClinic} from './useClinic';
import {getClinicDisplay} from '../utils/clinicDisplay';
export const triageOpenEvent='patient-triage-open';
export function useQuickSupport(){
  const user=useCurrentUser();const navigate=useNavigate();const {clinicInfo}=useClinic();
  return {clinic:getClinicDisplay(clinicInfo),allowed:!user||user.VaiTro==='Bệnh nhân',
    book:()=>navigate(user?'/patient-appointments':'/login'),
    openAI:()=>window.dispatchEvent(new Event(triageOpenEvent))};
}
