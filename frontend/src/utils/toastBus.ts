type ToastKind = 'success' | 'warning' | 'error';
interface ToastItem {id:number;kind:ToastKind;message:string}
let items:ToastItem[]=[];
let sequence=0;
const listeners=new Set<()=>void>();
const timers=new Map<number,ReturnType<typeof setTimeout>>();
const notify=()=>listeners.forEach(listener=>listener());
export const getToasts=()=>items;
export const subscribeToasts=(listener:()=>void)=>{listeners.add(listener);return()=>{listeners.delete(listener);};};
export function dismissToast(id:number){clearTimeout(timers.get(id));timers.delete(id);items=items.filter(item=>item.id!==id);notify();}
export function showToast(message:string,kind:ToastKind='success'){
  if(!message.trim())return;
  const existing=items.find(item=>item.message===message&&item.kind===kind);
  if(existing)dismissToast(existing.id);
  if(items.length===3)dismissToast(items[0].id);
  const id=++sequence;items=[...items,{id,kind,message}];
  timers.set(id,setTimeout(()=>dismissToast(id),4000));notify();
}
