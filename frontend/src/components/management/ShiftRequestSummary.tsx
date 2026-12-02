import type {WorkSchedule} from '../../services/staffService';
import {formatDate} from '../../utils/dateUtils';
import {shiftStatusLabel} from '../../utils/shiftSchedules';
export function ShiftRequestSummary({row}:{row:WorkSchedule}){
  const request=row.YeuCauDoiLich;
  return <div className="space-y-1.5 rounded-xl border border-sky-100 bg-sky-50/70 p-4 text-sm text-slate-700">
    <h3 className="font-semibold text-sky-800">Đề xuất thay đổi của Bác sĩ</h3>
    <p><strong>Bác sĩ:</strong> {row.TenBacSi}</p>
    {request&&<>
      <span className="inline-flex rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-sky-700">{shiftStatusLabel[request.status]}</span>
      <p><strong>Ca gốc:</strong> {formatDate(request.original.date)} · {request.original.start}–{request.original.end}</p>
      <p><strong>Đề xuất:</strong> {request.action==='suspend'?'Xin tạm ngưng ca':`Đổi sang ${formatDate(request.newDate)} · ${request.newStart}–${request.newEnd}`}</p>
      <p className="break-words"><strong>Lý do của bác sĩ:</strong> {request.reason}</p>
      {request.staffNote&&<p className="break-words"><strong>Ghi chú phản hồi của nhân viên:</strong> {request.staffNote}</p>}
    </>}
    <p className={row.SoLichDat?'text-amber-800':''}>{row.SoLichDat?`Đã có ${row.SoLichDat} bệnh nhân đặt — bắt buộc điều phối bác sĩ thay thế`:'Chưa có bệnh nhân đặt'}</p>
  </div>;
}
