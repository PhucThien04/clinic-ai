import type {useShiftRequestActions} from '../../hooks/useShiftRequestActions';
import {formatDate} from '../../utils/dateUtils';
export function ShiftRequestForm({state}:{state:ReturnType<typeof useShiftRequestActions>}){
  const row=state.selected;
  if(!row)return null;
  const inputClass='mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20';
  return <div className="space-y-5">
    <div className="space-y-1 rounded-xl border border-sky-100 bg-sky-50/70 p-3.5 text-sm text-slate-700">
      <p><strong>Ngày trực:</strong> {formatDate(row.NgayLamViec)}</p>
      <p><strong>Khung giờ:</strong> {row.GioBatDau.slice(0,5)}–{row.GioKetThuc.slice(0,5)}</p>
      <p><strong>Phòng khám:</strong> {row.TenPhongKham}</p>
      <p>{row.SoLichDat?`Đã có ${row.SoLichDat} bệnh nhân đặt — Nhân viên sẽ điều phối bác sĩ thay thế`:'Chưa có bệnh nhân đặt'}</p>
    </div>
    <p className="text-xs text-slate-500">Yêu cầu sẽ được gửi tới Nhân viên điều phối duyệt; ca trực vẫn giữ nguyên trạng thái cho đến khi được xác nhận.</p>
    <form onSubmit={state.submit}><fieldset disabled={state.saving} className="space-y-4 disabled:opacity-60">
      <label className="block text-sm font-medium text-slate-700">Hình thức yêu cầu<select className={inputClass} value={state.form.action} onChange={event=>state.change('action',event.target.value)}><option value="reschedule">Đổi sang ngày/giờ khác</option><option value="suspend">Xin tạm ngưng ca</option></select></label>
      {state.form.action==='reschedule'&&<>
        <label className="block text-sm font-medium text-slate-700">Ngày đề xuất<input required type="date" min={state.today} value={state.form.newDate} onChange={event=>state.change('newDate',event.target.value)} className={inputClass}/></label>
        <div className="grid grid-cols-2 gap-4">{[{name:'newStart',label:'Giờ bắt đầu',value:state.form.newStart},{name:'newEnd',label:'Giờ kết thúc',value:state.form.newEnd}].map(field=><label key={field.name} className="block text-sm font-medium text-slate-700">{field.label}<input required type="time" value={field.value} onChange={event=>state.change(field.name,event.target.value)} className={inputClass}/></label>)}</div>
      </>}
      <label className="block text-sm font-medium text-slate-700">Lý do<textarea required maxLength={120} rows={3} value={state.form.reason} onChange={event=>state.change('reason',event.target.value)} className={inputClass}/></label>
      <p className="text-xs text-slate-500">Ghi chú gốc và yêu cầu tối đa 255 ký tự. Vui lòng nhập lý do ngắn gọn.</p>
      <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-2"><button type="button" onClick={state.close} className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50">Hủy</button><button type="submit" className="rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-700">{state.saving?'Đang gửi...':'Gửi yêu cầu'}</button></div>
    </fieldset></form>
  </div>;
}
