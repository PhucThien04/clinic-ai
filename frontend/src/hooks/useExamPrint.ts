import {useEffect,useRef,useState} from 'react';
import {getExamPrintData} from '../services/examPrintService';
import type {ExamPrintData} from '../services/examPrintService';
import {getApiErrorMessage} from '../utils/apiErrors';
export function useExamPrint(id:string){
  const [data,setData]=useState<ExamPrintData|null>(null);const [loading,setLoading]=useState(false);const [error,setError]=useState('');const request=useRef(0);
  useEffect(()=>()=>{request.current++;},[id]);
  const open=async()=>{if(loading)return;const version=++request.current;setLoading(true);setError('');
    try{const result=await getExamPrintData(id);if(version===request.current)setData(result);}
    catch(error){if(version===request.current)setError(getApiErrorMessage(error,'Không thể tải phiếu khám.'));}
    finally{if(version===request.current)setLoading(false);}};
  const close=()=>setData(null);
  useEffect(()=>{
    if(!data)return;
    const previous=document.activeElement instanceof HTMLElement?document.activeElement:null;
    const overflow=document.body.style.overflow;document.body.style.overflow='hidden';
    const dialog=document.getElementById('exam-print-root');
    const controls=()=>Array.from(dialog?.querySelectorAll<HTMLElement>('button, [href], [tabindex="0"]')||[]);
    controls()[0]?.focus();
    const onKey=(e:KeyboardEvent)=>{
      if(e.key==='Escape'){e.preventDefault();setData(null);}
      if(e.key==='Tab'){
        const buttons=controls(),first=buttons[0],last=buttons.at(-1);
        if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}
        else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}
      }
    };
    window.addEventListener('keydown',onKey);
    return()=>{window.removeEventListener('keydown',onKey);document.body.style.overflow=overflow;previous?.focus();};
  },[data]);
  return {data,loading,error,open,close,print:()=>window.print()};
}
