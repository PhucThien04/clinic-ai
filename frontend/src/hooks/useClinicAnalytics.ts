import {useEffect,useState} from 'react';
import {clinicManageService} from '../services/clinicManageService';
import type {ClinicAnalytics,AnalyticsRange} from '../services/clinicAnalyticsService';
import {getApiErrorMessage} from '../utils/apiErrors';
export function useClinicAnalytics(refreshKey=0){
  const [range,setRange]=useState<AnalyticsRange>('7d');const [data,setData]=useState<ClinicAnalytics|null>(null);const [loading,setLoading]=useState(true);const [error,setError]=useState('');
  useEffect(()=>{let active=true;queueMicrotask(()=>{if(active){setLoading(true);setError('');}});
    clinicManageService.getAnalytics(range).then(result=>{if(active)setData(result);}).catch(error=>{if(active){setData(null);setError(getApiErrorMessage(error,'Không thể tải báo cáo.'));}}).finally(()=>{if(active)setLoading(false);});
    return()=>{active=false;};},[range,refreshKey]);
  return {data,range,setRange,loading,error};
}
