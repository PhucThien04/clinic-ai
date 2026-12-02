import type {useShiftRequestActions} from '../../hooks/useShiftRequestActions';
import {ShiftRequestSummary} from './ShiftRequestSummary';
export function ShiftResolutionForm({state,doctors}:{state:ReturnType<typeof useShiftRequestActions>;doctors:{IdTaiKhoan:string;HoTen:string}[]}){
  const row=state.selected;if(!row)return null;
  const approve=state.decision==='approve';const booked=(row.SoLichDat||0)>0;
  const inputClass='mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20';
  return <div className="space-y-5"><ShiftRequestSummary row={row}/>
    {booked&&<p className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800">Ca đã có bệnh nhân đặt. Khi duyệt, chỉ áp dụng phương án đổi bác sĩ thay thế để giữ nguyên lịch hẹn.</p>}
    <form onSubmit={state.submit}><fieldset disabled={state.saving} className="space-y-4 disabled:opacity-60">
      {approve&&<>
        <label className="block text-sm font-medium text-slate-700">Phương án xử lý<select className={inputClass} value={state.form.mode} onChange={event=>state.change('mode',event.target.value)}>
          {!booked&&<><option value="reschedule">Dời ngày/giờ</option><option value="suspend">Tạm ngưng ca</option></>}<option value="reassign">Bác sĩ thay thế</option>
        </select></label>
        {state.form.mode==='reassign'&&<label className="block text-sm font-medium text-slate-700">Bác sĩ thay thế<select required className={inputClass} value={state.form.IdBacSi} onChange={event=>state.change('IdBacSi',event.target.value)}><option value="">Chọn bác sĩ</option>{doctors.filter(doctor=>doctor.IdTaiKhoan.trim()!==row.IdBacSi.trim()).map(doctor=><option key={doctor.IdTaiKhoan} value={doctor.IdTaiKhoan}>{doctor.HoTen}</option>)}</select></label>}
        {state.form.mode==='reschedule'&&<>
          <label className="block text-sm font-medium text-slate-700">Ngày đề xuất<input required type="date" min={state.today} value={state.form.newDate} onChange={event=>state.change('newDate',event.target.value)} className={inputClass}/></label>
          <div className="grid grid-cols-2 gap-4">{[{name:'newStart',label:'Giờ bắt đầu',value:state.form.newStart},{name:'newEnd',label:'Giờ kết thúc',value:state.form.newEnd}].map(field=><label key={field.name} className="block text-sm font-medium text-slate-700">{field.label}<input required type="time" value={field.value} onChange={event=>state.change(field.name,event.target.value)} className={inputClass}/></label>)}</div>
        </>}
      </>}
      <label className="block text-sm font-medium text-slate-700">Ghi chú phản hồi cho bác sĩ<textarea maxLength={100} rows={3} value={state.form.staffNote} onChange={event=>state.change('staffNote',event.target.value)} className={inputClass}/></label>
      <p className="text-xs text-slate-500">Ghi chú gốc và yêu cầu tối đa 255 ký tự. Vui lòng phản hồi ngắn gọn.</p>
      <div className="flex justify-end gap-3 border-t border-slate-100 pt-4"><button type="button" onClick={state.close} className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50">Hủy</button><button type="submit" className={`rounded-xl px-4 py-2.5 text-sm font-semibold text-white ${approve?'bg-teal-600 hover:bg-teal-700':'bg-red-600 hover:bg-red-700'}`}>{state.saving?'Đang lưu...':approve?'Xác nhận duyệt':'Xác nhận từ chối'}</button></div>
    </fieldset></form>
  </div>;
}
