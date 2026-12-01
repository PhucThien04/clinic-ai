import {clinicalQueueView,clinicalStatusOptions} from '../utils/clinicalQueueFilters';
import type {ClinicalDateMode,ClinicalRoleMode,ClinicalStatusFilter} from '../utils/clinicalQueueFilters';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getClinicalQueue } from '../services/examinationService';
import type { ClinicalQueueItem } from '../services/examinationService';
import { authService } from '../services/authService';
import { clinicalError, getVietnamToday } from '../utils/clinicalExamUtils';
import {useNotificationHighlight} from './useNotificationHighlight';
import {useLocation} from 'react-router-dom';

export function useClinicalQueue(doctorView = false) {
  const location=useLocation();
  const user = authService.getCurrentUser();
  const isDoctor = doctorView && user?.VaiTro === 'Bác sĩ';
  const [queue, setQueue] = useState<ClinicalQueueItem[]>([]);
  const [date, setDate] = useState(getVietnamToday);
  const [dateMode,setDateModeState]=useState<ClinicalDateMode>('today');
  const effectiveDate=dateMode==='today'?getVietnamToday():date;
  const roleMode:ClinicalRoleMode=doctorView?'doctor':'nurse';
  const setDateMode=(mode:ClinicalDateMode)=>{if(mode==='today')setDate(getVietnamToday());setDateModeState(mode);};
  const [onlyMine, setOnlyMine] = useState(isDoctor);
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
      const rows = await getClinicalQueue(dateMode==='all' ? { all: true } : { date:effectiveDate });
      if (request === requestId.current) setQueue(rows);
    } catch (error) {
      if (request === requestId.current) { setQueueError(clinicalError(error)); setQueue([]); }
    } finally {
      if (request === requestId.current) setLoadingQueue(false);
    }
  }, [effectiveDate,dateMode]);
  const invalidate=useCallback(()=>{requestId.current++;},[]);
  useEffect(() => { let active=true;queueMicrotask(()=>{if(active)void refreshQueue();});return()=>{active=false;invalidate();}; }, [refreshQueue,invalidate,location.key]);
  const view=useMemo(()=>clinicalQueueView(queue,roleMode,isDoctor&&onlyMine,search,statusFilter),[queue,roleMode,isDoctor,onlyMine,search,statusFilter]);
  const filteredQueue=view.items;
  const resetFilters=()=>{setSearch('');setStatusFilter('all');};
  const notification=useNotificationHighlight({param:'appointmentId',ids:filteredQueue.map(row=>row.IdChiTietLD),ready:!loadingQueue});
  useEffect(()=>{
    let active=true;
    if(notification.targetId||notification.params.profileId)queueMicrotask(()=>{if(active){setDateModeState('all');setOnlyMine(false);setSearch('');setStatusFilter('all');}});
    return()=>{active=false;};
  },[notification.navigationKey,notification.targetId,notification.params.profileId]);
  return { queue, filteredQueue, date:effectiveDate, setDate, dateMode,setDateMode,roleMode,statusOptions:clinicalStatusOptions(roleMode),counts:view.counts,scopeCounts:view.scopeCounts,totalQueue:view.total,resetFilters,hasNarrowingFilters:!!search.trim()||statusFilter!=='all', isDoctor, onlyMine, setOnlyMine,
    notification,statusFilter, setStatusFilter, search, setSearch, loadingQueue, queueError, refreshQueue };
}
