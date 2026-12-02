// Đưa các ID đang xem về cuối để chúng không bị loại khi đạt giới hạn lưu trữ.
export function mergeReadNotificationIds(stored:string[],session:string[],viewed:string[]) {
  const latest=new Set(viewed);
  return Array.from(new Set([...stored,...session].filter(id=>!latest.has(id)).concat(viewed))).slice(-1000);
}

export function stableReadId(id:string,role:string):string {
  const visit=/^visit:([^:]+):([^:]+):(true|false):/.exec(id);
  if(visit){const entity=visit[1].trim();return role==='Nhân viên'?`staff-${visit[2]==='Đã xác nhận'?'confirmed':'pending'}-${entity}`:role==='Y tá'?`nurse-vitals-${entity}`:role==='Bác sĩ'?`doctor-${visit[3]==='true'?'ready':'waiting'}-${entity}`:`patient-status-${entity}-${visit[2]}`;}
  return id.replace(/:\d{4}-\d{2}-\d{2}T.*$/,'');
}
