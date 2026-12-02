import type {ReactNode} from 'react';
import {ChevronDown,ChevronUp} from 'lucide-react';
export function ClinicalDisclosure({title,children,warning=false}:{title:string;children:ReactNode;warning?:boolean}){
  return <details className={`group rounded-xl border p-5 ${warning?'border-amber-200 bg-amber-50':'border-slate-200 bg-white shadow-sm'}`}><summary className={`flex cursor-pointer list-none items-center justify-between gap-3 font-bold ${warning?'text-amber-900':'text-slate-900'}`}><span>{title}</span><ChevronDown size={18} className="shrink-0 group-open:hidden"/><ChevronUp size={18} className="hidden shrink-0 group-open:block"/></summary>{children}</details>;
}
