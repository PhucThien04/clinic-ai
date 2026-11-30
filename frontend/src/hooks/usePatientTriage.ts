import {useEffect,useRef,useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {useCurrentUser} from './useCurrentUser';
import {patientTriageService} from '../services/patientTriageService';
import type {TriageResult} from '../services/patientTriageService';
import {getApiErrorMessage} from '../utils/apiErrors';
import {bookingLink,loginForBooking} from '../utils/bookingIntent';
import {triageOpenEvent} from './useQuickSupport';
export function usePatientTriage(){
  const user=useCurrentUser();const navigate=useNavigate();const request=useRef(0);
  const [open,setOpen]=useState(false);const [symptoms,setSymptoms]=useState('');const [result,setResult]=useState<TriageResult|null>(null);
  const [submittedSymptom,setSubmittedSymptom]=useState('');
  const [loading,setLoading]=useState(false);const [error,setError]=useState('');
  useEffect(()=>()=>{request.current++;},[]);
  useEffect(()=>{const show=()=>setOpen(true);window.addEventListener(triageOpenEvent,show);return()=>window.removeEventListener(triageOpenEvent,show);},[]);
  useEffect(()=>{if(!open)return;const close=(event:KeyboardEvent)=>{if(event.key==='Escape')setOpen(false);};window.addEventListener('keydown',close);return()=>window.removeEventListener('keydown',close);},[open]);
  const analyze=async()=>{if(loading)return;const question=symptoms.trim();if(question.length<5)return;const version=++request.current;setSubmittedSymptom(question);setSymptoms('');setLoading(true);setError('');setResult(null);
    try{const data=await patientTriageService.triage(question);if(version===request.current)setResult(data);}
    catch(error){if(version===request.current)setError(getApiErrorMessage(error,'Chưa thể tư vấn. Vui lòng liên hệ phòng khám.'));}
    finally{if(version===request.current)setLoading(false);}};
  const book=()=>{const path=bookingLink(result?.service?`Đăng ký dịch vụ: ${result.service.TenDichVu}`:submittedSymptom);navigate(user?path:loginForBooking(path));setOpen(false);};
  const reset=()=>{request.current++;setSubmittedSymptom('');setSymptoms('');setResult(null);setError('');setLoading(false);};
  return {allowed:!user||user.VaiTro==='Bệnh nhân',open,setOpen,symptoms,setSymptoms,submittedSymptom,result,loading,error,analyze,book,reset};
}
