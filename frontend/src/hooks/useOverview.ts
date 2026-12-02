import {useEffect,useState} from 'react';
import {overviewService} from '../services/overviewService';
import type {OverviewData} from '../services/overviewService';
import {clinicalError} from '../utils/clinicalExamUtils';
export function useOverview(){
  const [data,setData]=useState<OverviewData|null>(null);const [error,setError]=useState('');const [loading,setLoading]=useState(true);const [version,setVersion]=useState(0);
  useEffect(()=>{const controller=new AbortController();void overviewService.get(controller.signal).then(data=>{if(!controller.signal.aborted){setData(data);setError('');}}).catch(error=>{if(!controller.signal.aborted)setError(clinicalError(error));}).finally(()=>{if(!controller.signal.aborted)setLoading(false);});return()=>controller.abort();},[version]);
  return {data,error,loading,refresh:()=>{setLoading(true);setVersion(value=>value+1);}};
}
