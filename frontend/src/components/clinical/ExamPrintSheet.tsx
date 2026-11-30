import {createPortal} from 'react-dom';
import {Printer,X} from 'lucide-react';
import {useExamPrint} from '../../hooks/useExamPrint';
import {stripOdontogramMarker} from '../../utils/odontogramUtils';
import {formatDate} from '../../utils/dateUtils';
import {vitalInputs} from '../../utils/clinicalExamUtils';
export function ExamPrintSheet({profileId}:{profileId:string}){
  const sheet=useExamPrint(profileId);const record=sheet.data?.exam;const conclusion=stripOdontogramMarker(record?.KetLuan);
  return <div className="print:hidden"><button type="button" onClick={()=>void sheet.open()} disabled={sheet.loading} className="inline-flex items-center gap-2 rounded-lg border border-sky-200 bg-white px-3 py-2 text-sm font-semibold text-sky-700 disabled:opacity-50"><Printer size={16}/>{sheet.loading?'Đang chuẩn bị phiếu...':'In / Xuất PDF'}</button>{sheet.error&&<p role="alert" className="mt-2 text-sm text-amber-800">{sheet.error}</p>}
    {sheet.data&&record&&createPortal(<section id="exam-print-root" role="dialog" aria-modal="true" aria-label="Phiếu khám điện tử" className="fixed inset-0 z-50 overflow-y-auto bg-slate-100 p-4 print:static print:bg-white print:p-0">
      <div className="mx-auto mb-4 flex max-w-3xl justify-end gap-2 print:hidden"><button type="button" onClick={sheet.print} className="rounded-lg bg-teal-600 px-4 py-2 font-bold text-white">In / Lưu PDF</button><button type="button" aria-label="Đóng phiếu khám" onClick={sheet.close} className="rounded-lg border border-slate-200 bg-white p-2"><X size={20}/></button></div>
      <article className="mx-auto max-w-3xl space-y-5 bg-white p-6 text-sm text-slate-900 shadow-sm sm:p-10 print:max-w-none print:p-0 print:shadow-none">
        <header className="border-b border-slate-200 pb-4"><h1 className="text-xl font-bold text-blue-900">{sheet.data.clinicInfo.TenPhongKham}</h1><p>{sheet.data.clinicInfo.DiaChi}</p><p>{sheet.data.clinicInfo.SoDienThoai} · {sheet.data.clinicInfo.Email}</p></header>
        <h2 className="text-center text-xl font-bold">PHIẾU KHÁM & CHỈ ĐỊNH NHA KHOA</h2>
        <dl className="grid grid-cols-2 gap-3"><div>Họ tên: <strong>{record.TenBenhNhan||'Chưa ghi nhận'}</strong></div><div>Ngày sinh: {formatDate(record.NgaySinh||'')}</div><div>Ngày khám: {formatDate(record.NgayLamViec||'')} {record.GioBatDau?.slice(0,5)}</div><div>Bác sĩ: {record.TenBacSi}</div><div className="col-span-2">Mã lượt khám: <strong>{record.IdChiTietLD}</strong></div></dl>
        <dl className="grid grid-cols-2 gap-3"><div>Giới tính: {record.GioiTinh||'Chưa ghi nhận'}</div><div>Số điện thoại: {record.SoDienThoai||'Chưa ghi nhận'}</div></dl>
        <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3">{vitalInputs.map(field=><div key={field.name}>{field.label}: <strong>{record[field.name]??'Chưa đo'}</strong></div>)}</dl>
        <p>Lý do khám: {record.LiDoKham||'Chưa ghi nhận'}</p><p className="whitespace-pre-line">Triệu chứng: {record.TrieuChung||'Chưa ghi nhận'}</p>
        <section><h3 className="font-bold">Tiền sử bệnh / Bệnh nền</h3>{record.tienSuBenh.length?<ul className="mt-2 list-disc space-y-1 pl-5">{record.tienSuBenh.map(item=><li key={item.IdTienSuBenh}><strong>{item.TenBenh}</strong> · {item.TrangThai||'Chưa ghi trạng thái'}{item.MoTa&&`: ${item.MoTa}`}</li>)}</ul>:<p>Chưa ghi nhận.</p>}</section>
        <section className="break-inside-avoid"><h3 className="font-bold">Chẩn đoán của bác sĩ</h3><p className="whitespace-pre-line">{stripOdontogramMarker(record.ChuanDoan)}</p><h3 className="mt-3 font-bold">Kết luận & Hướng điều trị</h3><p className="whitespace-pre-line">{conclusion}</p></section>
        <section><h3 className="font-bold">Hướng dẫn chăm sóc tại nhà (tham khảo)</h3><ul className="mt-2 list-disc space-y-2 pl-5">{sheet.data.instructions.map(line=><li key={line}>{line}</li>)}</ul><p className="mt-3 font-semibold">{sheet.data.warning}</p><p className="mt-3 text-xs">{sheet.data.disclaimer}</p></section>
        <p className="pt-4 text-right">Bác sĩ điều trị: {record.TenBacSi}</p>
      </article>
    </section>,document.body)}
  </div>;
}
