import {createPortal} from 'react-dom';
import {MessageCircle,X,LoaderCircle} from 'lucide-react';
import {usePatientTriage} from '../../hooks/usePatientTriage';
import {triageStatusLabel} from '../../utils/triageStatus';
export function PatientTriageWidget(){
  const chat=usePatientTriage();if(!chat.allowed)return null;
  return createPortal(<div className="print:hidden">{!chat.open?<button type="button" onClick={()=>chat.setOpen(true)} className="fixed bottom-6 right-6 z-40 flex items-center gap-2 rounded-full bg-teal-600 px-5 py-3 font-bold text-white shadow-xl hover:bg-teal-700"><MessageCircle size={20}/>Tư vấn đặt lịch</button>:
    <section role="dialog" aria-modal="false" aria-label="Trợ lý tư vấn triệu chứng" className="fixed bottom-6 right-4 z-50 flex max-h-[calc(100dvh-3rem)] w-[min(400px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
      <header className="flex items-center justify-between bg-blue-900 p-4 text-white"><h2 className="font-bold">Trợ lý nha khoa</h2><button type="button" aria-label="Đóng tư vấn" onClick={()=>chat.setOpen(false)}><X size={20}/></button></header>
      <div className="min-h-0 space-y-3 overflow-y-auto p-4 text-sm"><p className="leading-6 text-slate-600">Mô tả vấn đề răng miệng để được gợi ý đặt lịch. Không nhập tên, số điện thoại, địa chỉ hoặc thông tin định danh.</p>
        {!chat.submittedSymptom&&<><label className="block font-semibold text-slate-700">Triệu chứng<textarea value={chat.symptoms} onChange={e=>chat.setSymptoms(e.target.value)} maxLength={1500} rows={3} className="mt-2 w-full rounded-xl border border-slate-200 p-3 font-normal" placeholder="Ví dụ: Đau răng khi nhai từ hôm qua..."/></label>
        <button type="button" onClick={()=>void chat.analyze()} disabled={chat.loading||chat.symptoms.trim().length<5} className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 p-3 font-bold text-white disabled:opacity-50">Gợi ý hướng thăm khám</button></>}
        {chat.submittedSymptom&&<><div className="ml-6 rounded-2xl rounded-br-sm bg-sky-700 p-3 text-white"><p className="mb-1 text-xs font-semibold text-sky-100">Câu hỏi của bạn</p><p className="whitespace-pre-wrap break-words leading-6">{chat.submittedSymptom}</p></div><button type="button" onClick={chat.reset} disabled={chat.loading} className="text-xs font-semibold text-sky-700 underline disabled:opacity-50">Hỏi triệu chứng khác</button></>}
        {chat.loading&&<p role="status" className="flex items-center gap-2 rounded-xl bg-slate-50 p-3 text-slate-600"><LoaderCircle size={16} className="animate-spin"/>Đang chuẩn bị tư vấn...</p>}
        {chat.error&&<p role="alert" className="text-amber-800">{chat.error}</p>}
        {chat.result&&<><p className="text-xs font-medium text-slate-500">{triageStatusLabel(chat.result)}</p><p className="rounded-xl bg-sky-50 p-3 leading-6 text-blue-900">{chat.result.summary}</p><p className="rounded-xl bg-amber-50 p-3 leading-6 text-amber-900">{chat.result.warning}</p>
          {chat.result.service&&<p className="font-bold text-teal-700">Dịch vụ gợi ý: {chat.result.service.TenDichVu}</p>}
          <ul className="list-disc space-y-2 pl-5 text-slate-600">{chat.result.preparation.map(line=><li key={line}>{line}</li>)}</ul>
          {chat.result.urgency!=='urgent'&&<button type="button" onClick={chat.book} className="w-full rounded-xl bg-sky-700 p-3 font-bold text-white">Đặt lịch ngay với lý do này</button>}
          <p className="text-xs leading-5 text-slate-500">{chat.result.disclaimer}</p></>}
      </div>
    </section>}</div>,document.body);
}
