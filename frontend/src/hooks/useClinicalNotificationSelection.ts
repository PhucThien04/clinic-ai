import {useEffect,useRef} from 'react';
import type {useClinicalQueue} from './useClinicalQueue';

export function useClinicalNotificationSelection(queue:ReturnType<typeof useClinicalQueue>,onSelect:(id:string)=>Promise<void>) {
  const callback=useRef(onSelect),handled=useRef('');
  useEffect(()=>{callback.current=onSelect;},[onSelect]);
  const row=queue.filteredQueue.find(item=>(!queue.notification.targetId||item.IdChiTietLD===queue.notification.targetId)&&item.IdHoSoBenhNhan===queue.notification.params.profileId);
  const profileId=row?.IdHoSoBenhNhan||'',key=queue.notification.navigationKey;
  useEffect(()=>{
    if(!profileId||queue.loadingQueue||handled.current===key)return;
    const frame=window.requestAnimationFrame(()=>{handled.current=key;void callback.current(profileId);});
    return()=>window.cancelAnimationFrame(frame);
  },[profileId,key,queue.loadingQueue]);
}
