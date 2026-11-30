import {useLayoutEffect,useState} from 'react';
import type {CSSProperties,RefObject} from 'react';
import {notificationPosition} from '../utils/notificationPosition';
export function useNotificationPosition(open:boolean,placement:'header'|'sidebar',buttonRef:RefObject<HTMLButtonElement|null>,panelRef:RefObject<HTMLElement|null>){
  const [position,setPosition]=useState<CSSProperties>({visibility:'hidden'});
  useLayoutEffect(()=>{
    if(!open)return;
    const button=buttonRef.current,panel=panelRef.current;if(!button||!panel)return;
    const update=()=>{
      const width=Math.min(384,Math.max(1,window.innerWidth-32));
      const height=Math.min(panel.scrollHeight||panel.getBoundingClientRect().height,window.innerHeight-32);
      const next={...notificationPosition(button.getBoundingClientRect(),{width,height},{width:window.innerWidth,height:window.innerHeight},placement),visibility:'visible' as const};
      setPosition(previous=>JSON.stringify(previous)===JSON.stringify(next)?previous:next);
    };
    update();const observer=new ResizeObserver(update);observer.observe(panel);observer.observe(button);
    window.addEventListener('resize',update);window.addEventListener('scroll',update,true);
    return()=>{observer.disconnect();window.removeEventListener('resize',update);window.removeEventListener('scroll',update,true);};
  },[open,placement,buttonRef,panelRef]);
  return position;
}
