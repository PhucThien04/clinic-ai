import {clinicalQueueView,clinicalStatusOptions} from '../utils/clinicalQueueFilters';
import type {ClinicalDateMode,ClinicalRoleMode,ClinicalStatusFilter} from '../utils/clinicalQueueFilters';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getClinicalQueue } from '../services/examinationService';
import type { ClinicalQueueItem } from '../services/examinationService';
import { clinicalError, getVietnamToday } from '../utils/clinicalExamUtils';
import {useNotificationHighlight} from './useNotificationHighlight';
import {useLocation} from 'react-router-dom';

export function useClinicalQueue(doctorView = false) {
  const location=useLocation();
  const [queue, setQueue] = useState<ClinicalQueueItem[]>([]);
  const [date, setDate] = useState(getVietnamToday);
  const [dateMode,setDateModeState]=useState<ClinicalDateMode>('today');
  const effectiveDate=dateMode==='today'?getVietnamToday():date;
  const roleMode:ClinicalRoleMode=doctorView?'doctor':'nurse';
  const setDateMode=(mode:ClinicalDateMode)=>{if(mode==='today')setDate(getVietnamToday());setStatusFilter('all');setDateModeState(mode);};
  const [statusFilter, setStatusFilter] = useState<ClinicalStatusFilter>('all');
  const [search, setSearch] = useState('');
  const [loadingQueue, setLoadingQueue] = useState(false);
  const [queueError, setQueueError] = useState('');
  const requestId = useRef(0);
  const resolvedNotification=useRef('');
  const refreshQueue = useCallback(async () => {
    const request = ++requestId.current;
    setLoadingQueue(true);
    setQueueError('');
    try {
      const rows = await getClinicalQueue(dateMode==='history' ? { all: true } : { date:effectiveDate });
      if (request === requestId.current) setQueue(rows);
    } catch (error) {
      if (request === requestId.current) { setQueueError(clinicalError(error)); setQueue([]); }
    } finally {
      if (request === requestId.current) setLoadingQueue(false);
    }
  }, [effectiveDate,dateMode]);
  const invalidate=useCallback(()=>{requestId.current++;},[]);
  useEffect(() => { let active=true;queueMicrotask(()=>{if(active)void refreshQueue();});return()=>{active=false;invalidate();}; }, [refreshQueue,invalidate,location.key]);
  const view=useMemo(()=>clinicalQueueView(queue,roleMode,dateMode,search,statusFilter),[queue,roleMode,dateMode,search,statusFilter]);
  const filteredQueue=view.items;
  const notification=useNotificationHighlight({param:'appointmentId',ids:filteredQueue.map(row=>row.IdChiTietLD),ready:!loadingQueue});
  useEffect(()=>{
    let active=true;
    if(notification.targetId||notification.params.profileId)queueMicrotask(()=>{if(active){setDateModeState('history');setSearch('');setStatusFilter('all');}});
    return()=>{active=false;};
  },[notification.navigationKey,notification.targetId,notification.params.profileId]);
  useEffect(()=>{
    if(resolvedNotification.current===notification.navigationKey||(!notification.targetId&&!notification.params.profileId))return;
    const row=queue.find(item=>(notification.targetId?item.IdChiTietLD===notification.targetId:item.IdHoSoBenhNhan===notification.params.profileId));
    if(!row||dateMode!=='history')return;
    if(row.TrangThaiLich==='Hoàn thành'){resolvedNotification.current=notification.navigationKey;return;}
    let active=true;queueMicrotask(()=>{if(active){resolvedNotification.current=notification.navigationKey;setDate(row.NgayLamViec);setDateModeState('custom');}});
    return()=>{active=false;};
  },[queue,dateMode,notification.targetId,notification.params.profileId,notification.navigationKey]);
  return { queue, filteredQueue, date:effectiveDate, setDate, dateMode,setDateMode,roleMode,statusOptions:clinicalStatusOptions(roleMode),counts:view.counts,onlyMine:roleMode==='doctor',
    notification,statusFilter, setStatusFilter, search, setSearch, loadingQueue, queueError, refreshQueue };
}
