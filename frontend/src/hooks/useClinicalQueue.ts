import {clinicalQueueView,clinicalStatusOptions} from '../utils/clinicalQueueFilters';
import type {ClinicalRoleMode,ClinicalStatusFilter} from '../utils/clinicalQueueFilters';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getClinicalQueue } from '../services/examinationService';
import type { ClinicalQueueItem } from '../services/examinationService';
import { clinicalError, getVietnamToday } from '../utils/clinicalExamUtils';
import {useNotificationHighlight} from './useNotificationHighlight';
import {useLocation,useNavigate} from 'react-router-dom';

export function useClinicalQueue(doctorView = false) {
  const location=useLocation();const navigate=useNavigate();
  const targetParams=new URLSearchParams(location.search);
  const targetId=targetParams.get('appointmentId')||targetParams.get('profileId');
  const [resolvedKey,setResolvedKey]=useState('');
  const lookupTarget=!!targetId&&resolvedKey!==location.key;
  const historyView=location.pathname.endsWith('/history');
  const [historyDate,setHistoryDate]=useState('');
  const [queue, setQueue] = useState<ClinicalQueueItem[]>([]);
  const [date, setDate] = useState(getVietnamToday);
  const [dateMode,setDateModeState]=useState<'today'|'custom'>('today');
  const effectiveDate=dateMode==='today'?getVietnamToday():date;
  const roleMode:ClinicalRoleMode=doctorView?'doctor':'nurse';
  const setDateMode=(mode:'today'|'custom')=>{if(mode==='today')setDate(getVietnamToday());setStatusFilter('all');setDateModeState(mode);};
  const [statusFilter, setStatusFilter] = useState<ClinicalStatusFilter>('all');
  const [search, setSearch] = useState('');
  const [loadingQueue, setLoadingQueue] = useState(false);
  const [queueError, setQueueError] = useState('');
  const requestId = useRef(0);
  const refreshQueue = useCallback(async () => {
    const request = ++requestId.current;
    setLoadingQueue(true);
    setQueueError('');
    try {
      const rows = await getClinicalQueue(historyView||lookupTarget ? { all: true } : { date:effectiveDate });
      if (request === requestId.current) setQueue(rows);
    } catch (error) {
      if (request === requestId.current) { setQueueError(clinicalError(error)); setQueue([]); }
    } finally {
      if (request === requestId.current) setLoadingQueue(false);
    }
  }, [effectiveDate,historyView,lookupTarget]);
  const invalidate=useCallback(()=>{requestId.current++;},[]);
  useEffect(() => { let active=true;queueMicrotask(()=>{if(active)void refreshQueue();});return()=>{active=false;invalidate();}; }, [refreshQueue,invalidate,location.key]);
  const view=useMemo(()=>clinicalQueueView(queue.filter(item=>historyView?(!historyDate||item.NgayLamViec===historyDate):item.NgayLamViec===effectiveDate),roleMode,historyView?'history':dateMode,search,statusFilter),[queue,roleMode,dateMode,search,statusFilter,historyView,historyDate,effectiveDate]);
  const filteredQueue=view.items;
  const notification=useNotificationHighlight({param:'appointmentId',ids:filteredQueue.map(row=>row.IdChiTietLD),ready:!loadingQueue});
  useEffect(()=>{
    if(!lookupTarget||loadingQueue)return;
    const row=queue.find(item=>new URLSearchParams(location.search).has('appointmentId')?item.IdChiTietLD===targetId:item.IdHoSoBenhNhan===targetId);
    if(!row)return;
    let active=true;queueMicrotask(()=>{if(!active)return;
      setResolvedKey(location.key);setSearch('');setStatusFilter('all');setHistoryDate('');
      if(!historyView&&row.TrangThaiLich==='Hoàn thành'){navigate(`${doctorView?'/doctor':'/nurse'}/history${location.search}`,{replace:true});return;}
      if(!historyView){setDate(row.NgayLamViec);setDateModeState('custom');}
    });return()=>{active=false;};
  },[queue,loadingQueue,lookupTarget,targetId,location.key,location.search,historyView,doctorView,navigate]);
  return { historyView,historyDate,setHistoryDate,filteredQueue, date:effectiveDate, setDate, dateMode,setDateMode,statusOptions:clinicalStatusOptions(roleMode),counts:view.counts,
    notification,statusFilter, setStatusFilter, search, setSearch, loadingQueue, queueError, refreshQueue };
}
