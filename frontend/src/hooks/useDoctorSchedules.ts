import {useCallback,useEffect,useState} from 'react';
import {useLocation} from 'react-router-dom';
import {scheduleService} from '../services/scheduleService';
import type {WorkSchedule} from '../services/staffService';
import {clinicalError,getVietnamToday} from '../utils/clinicalExamUtils';
import {shiftScheduleView} from '../utils/shiftSchedules';
export function useDoctorSchedules(){
  const location=useLocation();const [rows,setRows]=useState<WorkSchedule[]>([]);const [loading,setLoading]=useState(false);const [error,setError]=useState('');const [mode,setMode]=useState('today');const [date,setDate]=useState(getVietnamToday);const [status,setStatus]=useState('');
  const load=useCallback(async()=>{setLoading(true);try{setRows(await scheduleService.mine());setError('');}catch(error){setError(clinicalError(error));}finally{setLoading(false);}},[]);
  useEffect(()=>{let active=true;queueMicrotask(()=>{if(active){if(new URLSearchParams(location.search).has('scheduleId')){setMode('all');setStatus('');}void load();}});return()=>{active=false;};},[load,location.key,location.search]);
  return {rows:shiftScheduleView(rows,mode==='custom'?date:mode==='today'?getVietnamToday():'',status),loading,error,mode,setMode,date,setDate,status,setStatus,load};
}
