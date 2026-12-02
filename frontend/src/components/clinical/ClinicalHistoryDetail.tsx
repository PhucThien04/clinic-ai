import type {PatientExamDetail} from '../../services/examinationService';
import {vitalInputs} from '../../utils/clinicalExamUtils';
import {nurseRecorderName} from '../../utils/vitalRecorder';
import {stripOdontogramMarker} from '../../utils/odontogramUtils';
export function ClinicalHistoryDetail({record,showVitals=true}:{record:PatientExamDetail;showVitals?:boolean}){
  return <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-700"><h2 className="font-bold text-slate-900">Chi tiết phiếu khám đã hoàn thành</h2>{showVitals&&<p>Y tá ghi nhận: {nurseRecorderName(record)} · Bác sĩ kết luận: {record.TenBacSi}</p>}
    {showVitals&&<dl className="grid gap-3 sm:grid-cols-3">{vitalInputs.map(field=><div key={field.name} className="rounded-lg bg-slate-50 p-3"><dt>{field.label}</dt><dd className="font-semibold">{record[field.name]??'Chưa đo'}</dd></div>)}</dl>}
    <p className="whitespace-pre-line">Triệu chứng: {record.TrieuChung||'Chưa ghi nhận'}</p><p className="whitespace-pre-line">Chẩn đoán: {stripOdontogramMarker(record.ChuanDoan)||'Chưa ghi nhận'}</p><p className="whitespace-pre-line">Kết luận: {stripOdontogramMarker(record.KetLuan)||'Chưa ghi nhận'}</p>
  </section>;
}
