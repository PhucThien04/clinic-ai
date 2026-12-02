import {createPortal} from 'react-dom';
import type {ReactNode} from 'react';
import {X} from 'lucide-react';
import {useModalDialog} from '../../hooks/useModalDialog';

export function ManagementModal({title,onClose,busy=false,children}:{title:string;onClose:()=>void;busy?:boolean;children:ReactNode}){
  const {dialogRef,titleId,onBackdropClick}=useModalDialog(onClose,busy);
  return createPortal(<div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs" onClick={onBackdropClick}>
    <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby={titleId} aria-busy={busy} tabIndex={-1}
      className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl outline-none">
      <div className="flex shrink-0 items-center justify-between gap-4 border-b border-slate-100 bg-white px-6 py-4">
        <h2 id={titleId} className="text-lg font-bold text-slate-900">{title}</h2>
        <button type="button" disabled={busy} title="Đóng" aria-label="Đóng" onClick={onClose}
          className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"><X size={18}/></button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">{children}</div>
    </div>
  </div>,document.body);
}
