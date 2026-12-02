import {useCallback,useEffect,useRef,useState} from 'react';
import {useLocation} from 'react-router-dom';
import {scheduleService} from '../services/scheduleService';
import type {WorkSchedule} from '../services/staffService';
import {clinicalError,getVietnamToday} from '../utils/clinicalExamUtils';
import {shiftScheduleDate,shiftScheduleView} from '../utils/shiftSchedules';
import {parseNotificationTarget} from '../utils/notificationTarget';
export function useDoctorSchedules(){
  const location=useLocation();const [rows,setRows]=useState<WorkSchedule[]>([]);
  const [loading,setLoading]=useState(false);const [error,setError]=useState('');
  const [date,setDate]=useState(getVietnamToday);const [status,setStatus]=useState('');
  const requestId=useRef(0);
  const targetId=parseNotificationTarget(location.search).scheduleId;
  const load=useCallback(async()=>{
    const current=++requestId.current;setLoading(true);
    try{
      const items=await scheduleService.mine();if(current!==requestId.current)return;
      setRows(items);setError('');
      if(targetId){setDate(previous=>shiftScheduleDate(items,targetId,previous));setStatus('');}
    }catch(error){if(current===requestId.current)setError(clinicalError(error));}
    finally{if(current===requestId.current)setLoading(false);}
  },[targetId]);
  const invalidate=useCallback(()=>{requestId.current++;},[]);
  useEffect(()=>{let active=true;queueMicrotask(()=>{if(active)void load();});return()=>{active=false;invalidate();};},[load,invalidate,location.key]);
  return {rows:shiftScheduleView(rows,date,status),loading,error,date,setDate,status,setStatus,load,today:getVietnamToday()};
}
