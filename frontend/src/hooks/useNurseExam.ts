import {showToast} from '../utils/toastBus';
import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { useClinicalQueue } from './useClinicalQueue';
import { useClinicalPatient } from './useClinicalPatient';
import {useClinicalNotificationSelection} from './useClinicalNotificationSelection';
import { updateClinicalVitals } from '../services/examinationService';
import { clinicalError, emptyVitals, recordToVitals, vitalsToPayload } from '../utils/clinicalExamUtils';
import type { VitalsForm } from '../utils/clinicalExamUtils';

export function useNurseExam() {
  const clinicalQueue = useClinicalQueue();
  const patient = useClinicalPatient();
  const [vitals, setVitals] = useState<VitalsForm>(emptyVitals);
  const [saving, setSaving] = useState(false);
  const selectionVersion = useRef(0);
  const handleClosePatient = () => {
    selectionVersion.current++;
    patient.clearPatientExam();
    setVitals(emptyVitals);


  };
  const selectPatient = async (id: string) => {
    selectionVersion.current++;
    setVitals(emptyVitals);
    const record = await patient.fetchPatientExam(id);
    if (record) setVitals(recordToVitals(record));
  };
  const handleSubmitVitals = async (event: FormEvent) => {
    event.preventDefault();
    if (!patient.patientRecord || saving) return;
    const version = selectionVersion.current;
    setSaving(true);
    try {
      const result = await updateClinicalVitals(vitalsToPayload(patient.patientRecord.IdHoSoBenhNhan, vitals));
      if (version === selectionVersion.current) showToast(result.message);
      await clinicalQueue.refreshQueue();
      if (version !== selectionVersion.current) return;
      const record = await patient.fetchPatientExam(patient.patientRecord.IdHoSoBenhNhan);
      if (record) setVitals(recordToVitals(record));
    } catch (error) { if (version === selectionVersion.current) showToast(clinicalError(error),'error'); }
    finally { setSaving(false); }
  };
  const canSave = !clinicalQueue.historyView && !!patient.patientRecord?.IdChiTietLD
    && ['Đã xác nhận', 'Đang khám'].includes(patient.patientRecord.TrangThaiLich || '');
  useClinicalNotificationSelection(clinicalQueue,selectPatient);
  return { ...clinicalQueue, ...patient, vitals, setVitals, saving, canSave,
    selectPatient, handleSubmitVitals, handleClosePatient };
}
