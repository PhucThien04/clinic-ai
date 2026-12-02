import {useEffect,useRef,useState} from 'react';
import {useLocation} from 'react-router-dom';

export function useDashboardMenu() {
  const location=useLocation();
  const [openKey,setOpenKey]=useState<string|null>(null);
  const open=openKey===location.key;
  const buttonRef=useRef<HTMLButtonElement>(null);
  const drawerRef=useRef<HTMLElement>(null);
  useEffect(()=>{
    if(!open)return;
    const trigger=buttonRef.current;
    const overflow=document.body.style.overflow;document.body.style.overflow='hidden';
    const controls=()=>Array.from(drawerRef.current?.querySelectorAll<HTMLElement>('a,button')||[]);
    controls()[0]?.focus();
    const close=()=>setOpenKey(null);
    const onKey=(event:KeyboardEvent)=>{
      if(event.key==='Escape')close();
      if(event.key==='Tab'){
        const items=controls(),first=items[0],last=items.at(-1);
        if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus();}
        else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}
      }
    };
    const desktop=window.matchMedia('(min-width: 1024px)');
    const onResize=()=>{if(desktop.matches)close();};
    desktop.addEventListener('change',onResize);window.addEventListener('keydown',onKey);
    return()=>{document.body.style.overflow=overflow;window.removeEventListener('keydown',onKey);desktop.removeEventListener('change',onResize);trigger?.focus();};
  },[open]);
  return {open,buttonRef,drawerRef,show:()=>setOpenKey(location.key),close:()=>setOpenKey(null)};
}
