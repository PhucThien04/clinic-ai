import {createPortal} from 'react-dom';
import {Printer,X} from 'lucide-react';
import {useExamPrint} from '../../hooks/useExamPrint';
import {ExamPrintDocument} from './ExamPrintDocument';
export function ExamPrintSheet({profileId}:{profileId:string}){
  const sheet=useExamPrint(profileId);const record=sheet.data?.exam;
  return <div className="print:hidden"><button type="button" onClick={()=>void sheet.open()} disabled={sheet.loading} className="inline-flex items-center gap-2 rounded-lg border border-sky-200 bg-white px-3 py-2 text-sm font-semibold text-sky-700 disabled:opacity-50"><Printer size={16}/>{sheet.loading?'Đang chuẩn bị phiếu...':'In / Xuất PDF'}</button>{sheet.error&&<p role="alert" className="mt-2 text-sm text-amber-800">{sheet.error}</p>}
    {sheet.data&&record&&createPortal(<section id="exam-print-root" role="dialog" aria-modal="true" aria-label="Phiếu khám điện tử" className="fixed inset-0 z-50 overflow-y-auto bg-slate-100 p-4 print:static print:bg-white print:p-0">
      <div className="mx-auto mb-4 flex max-w-3xl justify-end gap-2 print:hidden"><button type="button" onClick={sheet.print} className="rounded-lg bg-teal-600 px-4 py-2 font-bold text-white">In / Lưu PDF</button><button type="button" aria-label="Đóng phiếu khám" onClick={sheet.close} className="rounded-lg border border-slate-200 bg-white p-2"><X size={20}/></button></div>
      <ExamPrintDocument data={sheet.data}/>
    </section>,document.body)}
  </div>;
}
