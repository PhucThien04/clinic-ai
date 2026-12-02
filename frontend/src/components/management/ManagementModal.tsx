import {createPortal} from 'react-dom';
import type {ReactNode} from 'react';
import {X} from 'lucide-react';
import {useModalDialog} from '../../hooks/useModalDialog';

export function ManagementModal({title,onClose,busy=false,children,compact=false}:{title:string;onClose:()=>void;busy?:boolean;children:ReactNode;compact?:boolean}){
  const {dialogRef,titleId,onBackdropClick}=useModalDialog(onClose,busy);
  return createPortal(<div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs" onClick={onBackdropClick}>
    <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby={titleId} aria-busy={busy} tabIndex={-1}
      className={`max-h-[calc(100dvh-2rem)] w-full overflow-y-auto bg-white outline-none ${compact?'max-w-lg space-y-5 rounded-2xl border border-slate-200 p-6 shadow-2xl':'max-w-xl rounded-xl shadow-xl'}`}>
      <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-4">
        <h2 id={titleId} className="text-lg font-bold text-slate-900">{title}</h2>
        <button type="button" disabled={busy} title="Đóng" aria-label="Đóng" onClick={onClose}
          className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"><X size={18}/></button>
      </div>
      {children}
    </div>
  </div>,document.body);
}
