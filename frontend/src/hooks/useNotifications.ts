import {useCallback,useEffect,useRef,useState} from 'react';
import {useLocation,useNavigate} from 'react-router-dom';
import {authService} from '../services/authService';
import {notificationService} from '../services/notificationService';
import type {Notification} from '../services/notificationService';
import {useNotificationPosition} from './useNotificationPosition';
import {mergeReadNotificationIds,stableReadId} from '../utils/notificationReadState';

function readIds(key:string,legacyKey:string,role:string):string[]{
  try{const value:unknown=JSON.parse(localStorage.getItem(key)||localStorage.getItem(legacyKey)||'[]');return Array.isArray(value)?value.filter((id):id is string=>typeof id==='string').map(id=>stableReadId(id,role)).slice(-1000):[];}catch{return [];}
}
export function useNotifications(placement:'header'|'sidebar'='header'){
  const user=authService.getCurrentUser();
  const accountId:string=user?.IdTaiKhoan?.trim()||'';
  const role:string=user?.VaiTro||'';
  const key=`clinic_notif_read_${accountId}`;
  const legacyKey=`clinic-notifications:read:${user?.IdTaiKhoan||''}`;
  const location=useLocation();const navigate=useNavigate();
  const [data,setData]=useState<{accountId:string;role:string;items:Notification[]}>({accountId:'',role:'',items:[]});
  const [read,setRead]=useState<{key:string;ids:string[]}>(()=>({key,ids:readIds(key,legacyKey,role)}));
  const [openKey,setOpenKey]=useState<string|null>(null);
  const panelKey=JSON.stringify([accountId,role,location.pathname,location.search]);const open=openKey===panelKey;
  const setOpen=useCallback((value:boolean)=>setOpenKey(value?panelKey:null),[panelKey,setOpenKey]);const [loading,setLoading]=useState(false);const [error,setError]=useState('');
  useEffect(()=>{let active=true;queueMicrotask(()=>{if(active)setOpenKey(null);});return()=>{active=false;};},[panelKey]);
  const [now,setNow]=useState(Date.now);const refreshRef=useRef<()=>void>(()=>{});
  const containerRef=useRef<HTMLDivElement>(null);const buttonRef=useRef<HTMLButtonElement>(null);
  const panelRef=useRef<HTMLElement>(null);
  const panelPosition=useNotificationPosition(open,placement,buttonRef,panelRef);
  const notifications=data.accountId===accountId&&data.role===role?data.items:[];
  const readSet=new Set(read.key===key?read.ids:readIds(key,legacyKey,role));
  useEffect(()=>{
    if(!accountId)return;
    const controller=new AbortController();let pending=false;let queued=false;
    const load=async()=>{
      if(controller.signal.aborted)return;
      if(pending){queued=true;return;}pending=true;setLoading(true);setNow(Date.now());
      try{const items=await notificationService.getNotifications(controller.signal);if(!controller.signal.aborted){setData({accountId,role,items});setError('');}}
      catch{if(!controller.signal.aborted)setError('Chưa thể tải thông báo. Hệ thống sẽ tự thử lại.');}
      finally{pending=false;if(!controller.signal.aborted){setLoading(false);if(queued){queued=false;void load();}}}
    };
    refreshRef.current=()=>void load();
    const changed=()=>void load();
    window.addEventListener('notifications-updated',changed);
    void load();const timer=window.setInterval(()=>void load(),45000);
    return()=>{controller.abort();window.clearInterval(timer);window.removeEventListener('notifications-updated',changed);refreshRef.current=()=>{};};
  },[accountId,role,location.pathname,location.search]);
  useEffect(()=>{
    const sync=(event:StorageEvent)=>{if(event.key===key){setRead({key,ids:readIds(key,legacyKey,role)});}};
    window.addEventListener('storage',sync);return()=>window.removeEventListener('storage',sync);
  },[key,legacyKey,role]);
  useEffect(()=>{
    if(!open)return;
    const timer=window.setInterval(()=>setNow(Date.now()),30000);
    const outside=(event:PointerEvent)=>{if(event.target instanceof Node&&!containerRef.current?.contains(event.target)&&!panelRef.current?.contains(event.target))setOpen(false);};
    const escape=(event:KeyboardEvent)=>{if(event.key==='Escape'){setOpen(false);buttonRef.current?.focus();}};
    document.addEventListener('pointerdown',outside);document.addEventListener('keydown',escape);
    return()=>{window.clearInterval(timer);document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape);};
  },[open,setOpen]);
  const markRead=useCallback((ids:string[])=>{
    if(!accountId)return;
    const merged=mergeReadNotificationIds(readIds(key,legacyKey,role),read.key===key?read.ids:[],ids);
    setRead({key,ids:merged});
    try{localStorage.setItem(key,JSON.stringify(merged));}catch{/* Giữ trạng thái trong phiên khi storage không khả dụng. */}
  },[accountId,key,legacyKey,role,read,setRead]);
  const selectNotification=(item:Notification)=>{setOpen(false);navigate(item.link);};
  const toggleOpen=()=>{if(!open){markRead(notifications.map(item=>item.id));setNow(Date.now());refreshRef.current();}setOpen(!open);};
  return {loggedIn:!!accountId,notifications,unreadCount:notifications.filter(item=>!readSet.has(item.id)).length,isRead:(id:string)=>readSet.has(id),
    selectNotification,open,toggleOpen,now,loading,error,containerRef,buttonRef,panelRef,panelPosition};
}
