import {useEffect,useRef,useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {useCurrentUser} from './useCurrentUser';
import {patientTriageService} from '../services/patientTriageService';
import type {TriageResult} from '../services/patientTriageService';
import {getApiErrorMessage} from '../utils/apiErrors';
import {bookingLink,loginForBooking} from '../utils/bookingIntent';
export function usePatientTriage(){
  const user=useCurrentUser();const navigate=useNavigate();const request=useRef(0);
  const [open,setOpen]=useState(false);const [symptoms,setSymptoms]=useState('');const [result,setResult]=useState<TriageResult|null>(null);
  const [loading,setLoading]=useState(false);const [error,setError]=useState('');
  useEffect(()=>()=>{request.current++;},[]);
  useEffect(()=>{if(!open)return;const close=(event:KeyboardEvent)=>{if(event.key==='Escape')setOpen(false);};window.addEventListener('keydown',close);return()=>window.removeEventListener('keydown',close);},[open]);
  const analyze=async()=>{if(loading)return;const version=++request.current;setLoading(true);setError('');setResult(null);
    try{const data=await patientTriageService.triage(symptoms);if(version===request.current)setResult(data);}
    catch(error){if(version===request.current)setError(getApiErrorMessage(error,'Chưa thể tư vấn. Vui lòng liên hệ phòng khám.'));}
    finally{if(version===request.current)setLoading(false);}};
  const book=()=>{const path=bookingLink(result?.service?`Đăng ký dịch vụ: ${result.service.TenDichVu}`:symptoms);navigate(user?path:loginForBooking(path));setOpen(false);};
  return {allowed:!user||user.VaiTro==='Bệnh nhân',open,setOpen,symptoms,setSymptoms,result,loading,error,analyze,book};
}
