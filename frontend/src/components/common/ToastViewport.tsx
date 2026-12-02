import {createPortal} from 'react-dom';
import {CheckCircle2,AlertTriangle,X} from 'lucide-react';
import {useToasts} from '../../hooks/useToasts';
const colors={success:'border-teal-600 text-teal-700',warning:'border-amber-600 text-amber-700',error:'border-red-600 text-red-700'};
export function ToastViewport(){
  const {items,dismiss}=useToasts();
  return createPortal(<div aria-label="Thông báo thao tác" className="pointer-events-none fixed bottom-24 right-6 z-[80] flex w-[min(380px,calc(100vw-3rem))] flex-col gap-3">{items.map(item=><div key={item.id} role={item.kind==='error'?'alert':'status'} className={`pointer-events-auto flex items-start gap-3 rounded-xl border-l-4 bg-white p-4 shadow-xl ${colors[item.kind]}`}>
    {item.kind==='success'?<CheckCircle2 size={20} className="shrink-0"/>:<AlertTriangle size={20} className="shrink-0"/>}<p className="min-w-0 flex-1 break-words text-sm">{item.message}</p><button type="button" aria-label="Đóng thông báo" onClick={()=>dismiss(item.id)} className="rounded p-1 hover:bg-slate-100"><X size={16}/></button>
  </div>)}</div>,document.body);
}
