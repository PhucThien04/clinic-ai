import {useEffect,useRef,useState} from 'react';
import {useLocation} from 'react-router-dom';
import {notificationHighlightClass,notificationTargetPage,parseNotificationTarget} from '../utils/notificationTarget';
import type {NotificationTargetKey} from '../utils/notificationTarget';

interface Options {param:NotificationTargetKey;ids:string[];ready?:boolean;enabled?:boolean;pageSize?:number;currentPage?:number;onPageChange?:(page:number)=>void}
export function useNotificationHighlight({param,ids,ready=true,enabled=true,pageSize,currentPage,onPageChange}:Options) {
  const location=useLocation();
  const params=parseNotificationTarget(location.search),targetId=params[param];
  const navigationKey=JSON.stringify([location.key,location.pathname,location.search,location.state?.highlightAt]);
  const [active,setActive]=useState({key:'',id:''});
  useEffect(()=>{if(!active.id||active.key!==navigationKey)return;const timer=window.setTimeout(()=>setActive({key:'',id:''}),4000);return()=>window.clearTimeout(timer);},[active,navigationKey]);
  const handled=useRef('');const changePage=useRef(onPageChange);
  useEffect(()=>{changePage.current=onPageChange;},[onPageChange]);
  const signature=JSON.stringify(ids);
  useEffect(()=>{
    if(!enabled||!ready||!targetId||handled.current===navigationKey)return;
    const currentIds=JSON.parse(signature) as string[];
    if(!currentIds.includes(targetId))return;
    const targetPage=pageSize?notificationTargetPage(currentIds,targetId,pageSize):null;
    if(targetPage&&targetPage!==currentPage){changePage.current?.(targetPage);return;}
    const reveal=()=>{
      if(handled.current===navigationKey)return;
      const element=Array.from(document.querySelectorAll<HTMLElement>('[data-notification-target]')).find(node=>node.dataset.notificationTarget===targetId);
      if(!element)return;
      observer.disconnect();handled.current=navigationKey;
      element.scrollIntoView({behavior:'smooth',block:'center'});
      setActive({key:navigationKey,id:targetId});
    };
    const observer=new MutationObserver(reveal);
    observer.observe(document.body,{childList:true,subtree:true});
    const frame=window.requestAnimationFrame(reveal);
    return()=>{observer.disconnect();window.cancelAnimationFrame(frame);};
  },[enabled,ready,targetId,navigationKey,signature,pageSize,currentPage]);
  return {params,targetId,navigationKey,className:(id:string)=>enabled&&active.key===navigationKey&&active.id===id?notificationHighlightClass:'transition-all duration-300'};
}
