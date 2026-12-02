const vitalKeys=['NhietDo','HuyetApTamThu','HuyetApTamTruong','NhipTim','NhipTho','CanNang','ChieuCao'] as const;
type VitalRecorderRecord=Partial<Record<typeof vitalKeys[number],number|string|null>>&{TenYTaGhiNhan?:string|null};

export function hasRecordedVitals(record:VitalRecorderRecord) {
  return vitalKeys.some(key=>record[key]!==null&&record[key]!==undefined&&String(record[key]).trim()!=='');
}

export function nurseRecorderName(record:VitalRecorderRecord) {
  return hasRecordedVitals(record)?record.TenYTaGhiNhan||'Chưa ghi nhận':'Chưa ghi nhận';
}
