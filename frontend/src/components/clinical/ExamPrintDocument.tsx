import type {ExamPrintData} from '../../services/examPrintService';
import {formatDate} from '../../utils/dateUtils';
import {stripOdontogramMarker} from '../../utils/odontogramUtils';
import {formatPrintMeasurement,printVitalRows} from '../../utils/examPrintUtils';

export function ExamPrintDocument({data}:{data:ExamPrintData}) {
  const record=data.exam;
  const examDate=formatDate(record.NgayLamViec||'')||'Chưa ghi nhận';
  const examTime=record.GioBatDau?.slice(0,5)||'';
  return <article className="mx-auto max-w-3xl space-y-6 rounded-xl bg-white p-5 text-sm leading-relaxed text-slate-800 shadow-lg sm:p-9 print:max-w-none print:space-y-4 print:rounded-none print:p-0 print:text-xs print:shadow-none">
    <header className="grid gap-5 border-b-2 border-sky-700 pb-5 sm:grid-cols-[minmax(0,1fr)_190px] print:grid-cols-[minmax(0,1fr)_180px] print:pb-4">
      <div className="flex min-w-0 items-start gap-3">
        <svg viewBox="0 0 64 64" role="img" aria-label="Biểu tượng nha khoa" className="h-16 w-16 shrink-0 text-sky-700 print:h-14 print:w-14" fill="none">
          <rect x="1" y="1" width="62" height="62" rx="15" fill="currentColor"/>
          <path d="M17 22c0-8 7-12 15-8 8-4 15 0 15 8 0 9-5 24-9 26-4 2-2-15-6-15s-2 17-6 15c-4-2-9-17-9-26Z" fill="white"/>
          <path d="M32 19v10m-5-5h10" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
          <circle cx="48" cy="47" r="10" className="fill-teal-600"/>
          <path d="M48 42v10m-5-5h10" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
        </svg>
        <div className="min-w-0 break-words"><h1 className="text-base font-extrabold uppercase leading-snug text-sky-800 sm:text-lg print:text-base">{data.clinicInfo.TenPhongKham||'Phòng khám nha khoa'}</h1><p className="mt-2 text-xs text-slate-600">{data.clinicInfo.DiaChi||'Chưa cập nhật địa chỉ'}</p><p className="mt-1 text-xs text-slate-600">Điện thoại: {data.clinicInfo.SoDienThoai||'Chưa cập nhật'}</p>{data.clinicInfo.Email&&<p className="mt-1 break-all text-xs text-slate-600">Email: {data.clinicInfo.Email}</p>}</div>
      </div>
      <dl className="min-w-0 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs print:bg-white"><dt className="font-semibold uppercase tracking-wide text-slate-500">Mã lượt khám</dt><dd className="mt-1 break-all font-mono text-sm font-bold text-sky-800">{record.IdChiTietLD}</dd><dt className="mt-3 text-slate-500">Ngày giờ khám</dt><dd className="mt-1 font-semibold">{examTime} · {examDate}</dd></dl>
    </header>
    <div className="break-inside-avoid text-center"><p className="text-[10px] font-semibold uppercase tracking-widest text-teal-700">Hồ sơ chăm sóc răng miệng</p><h2 className="mt-1 text-lg font-extrabold text-slate-900 sm:text-xl print:text-lg">PHIẾU KHÁM &amp; CHỈ ĐỊNH NHA KHOA</h2><div className="mx-auto mt-3 h-px w-24 bg-sky-600"/></div>
    <section className="break-inside-avoid rounded-xl border border-slate-200 bg-slate-50/70 p-4 print:bg-white"><h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-sky-800">Thông tin bệnh nhân</h3><dl className="grid grid-cols-2 gap-x-6 gap-y-3">
      {[['Họ và tên',record.TenBenhNhan],['Ngày sinh',formatDate(record.NgaySinh||'')],['Giới tính',record.GioiTinh],['Số điện thoại',record.SoDienThoai],['Bác sĩ điều trị',record.TenBacSi],['Ngày giờ khám',`${examTime} · ${examDate}`]].map(([label,value])=><div key={label} className="min-w-0 break-words"><dt className="text-xs text-slate-500">{label}</dt><dd className="mt-0.5 font-semibold text-slate-900">{value||'Chưa ghi nhận'}</dd></div>)}
    </dl></section>
    <section className="break-inside-avoid"><h3 className="mb-2 font-bold text-sky-800">Chỉ số sinh hiệu</h3><table className="w-full table-fixed border-collapse text-left text-xs"><caption className="sr-only">Các chỉ số đo tại lượt khám</caption><tbody>{printVitalRows.map((row,index)=><tr key={index}>{row.map(field=><VitalCells key={field.name} label={field.label} value={formatPrintMeasurement(record[field.name],field.unit)} wide={row.length===1}/>)}</tr>)}</tbody></table></section>
    <section className="break-inside-avoid"><h3 className="mb-2 font-bold text-sky-800">Thông tin tiếp nhận</h3><dl className="space-y-2 rounded-lg border border-slate-200 p-4"><div><dt className="font-semibold">Lý do khám</dt><dd className="mt-1 whitespace-pre-line break-words text-slate-600">{record.LiDoKham||'Chưa ghi nhận'}</dd></div><div><dt className="font-semibold">Triệu chứng lâm sàng</dt><dd className="mt-1 whitespace-pre-line break-words text-slate-600">{record.TrieuChung||'Chưa ghi nhận'}</dd></div></dl></section>
    {record.tienSuBenh.length>0&&<section className="break-inside-avoid"><h3 className="mb-2 font-bold text-sky-800">Tiền sử bệnh / Bệnh nền</h3><ul className="space-y-2">{record.tienSuBenh.map(item=><li key={item.IdTienSuBenh} className="break-inside-avoid rounded-lg border border-slate-200 p-3"><div className="flex items-start justify-between gap-3"><strong className="min-w-0 break-words">{item.TenBenh}</strong><span className="shrink-0 rounded border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-900">{item.TrangThai||'Chưa ghi trạng thái'}</span></div>{item.MoTa&&<p className="mt-1 whitespace-pre-line break-words text-xs text-slate-600">{item.MoTa}</p>}</li>)}</ul></section>}
    <section className="break-inside-avoid rounded-r-lg border border-l-4 border-slate-200 border-l-sky-600 p-4"><h3 className="mb-3 font-bold text-sky-800">Kết quả khám &amp; Chỉ định</h3><h4 className="font-semibold">Chẩn đoán của bác sĩ</h4><p className="mt-1 whitespace-pre-line break-words">{stripOdontogramMarker(record.ChuanDoan)||'Chưa ghi nhận'}</p><h4 className="mt-3 font-semibold">Kết luận &amp; Hướng điều trị</h4><p className="mt-1 whitespace-pre-line break-words">{stripOdontogramMarker(record.KetLuan)||'Chưa ghi nhận'}</p></section>
    <section className="break-inside-avoid rounded-xl border border-teal-200 bg-teal-50/50 p-4 print:bg-white"><h3 className="font-bold text-teal-800">Hướng dẫn chăm sóc tại nhà (tham khảo)</h3><ul className="mt-3 list-disc space-y-2 pl-5">{data.instructions.map(line=><li key={line} className="break-words">{line}</li>)}</ul></section>
    <aside className="break-inside-avoid rounded-lg border border-amber-300 bg-amber-50/70 p-3 text-xs text-amber-950"><h3 className="font-bold">Lưu ý tái khám / Cấp cứu</h3><p className="mt-1 whitespace-pre-line break-words">{data.warning}</p></aside>
    <p className="break-inside-avoid text-xs italic text-slate-500">{data.disclaimer}</p>
    <footer className="grid break-inside-avoid grid-cols-2 gap-6 border-t border-slate-200 pt-5 text-center"><div><h3 className="font-bold">Bệnh nhân / Người nhà</h3><p className="mt-1 text-xs italic text-slate-500">(Ký, ghi rõ họ tên)</p><div className="h-20"/></div><div><p className="text-xs italic text-slate-500">Ngày khám: {examDate}</p><h3 className="mt-1 font-bold">Bác sĩ điều trị</h3><p className="mt-1 text-xs italic text-slate-500">(Ký, ghi rõ họ tên)</p><div className="h-16"/><p className="font-semibold">{record.TenBacSi||'Chưa ghi nhận'}</p></div></footer>
  </article>;
}

function VitalCells({label,value,wide}:{label:string;value:string;wide:boolean}) {
  return <><th scope="row" className="border border-slate-200 bg-slate-50 p-2 font-medium text-slate-600 print:bg-white">{label}</th><td colSpan={wide?3:1} className="border border-slate-200 p-2 font-semibold text-slate-900">{value}</td></>;
}
