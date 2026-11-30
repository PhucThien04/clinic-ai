export const toothStates = ['Bình thường','Sâu răng','Viêm tủy','Đã trám','Nhổ bỏ','Bọc sứ','Cấy ghép Implant'] as const;
export type ToothState = typeof toothStates[number];
export interface ToothEntry {status: number; note: string}
export interface Odontogram {mode: 'permanent'|'primary'; teeth: Record<string, ToothEntry>}
export const dentalRows = {
  permanent: [[18,17,16,15,14,13,12,11,21,22,23,24,25,26,27,28],[48,47,46,45,44,43,42,41,31,32,33,34,35,36,37,38]],
  primary: [[55,54,53,52,51,61,62,63,64,65],[85,84,83,82,81,71,72,73,74,75]],
};
export const emptyOdontogram = (): Odontogram => ({mode:'permanent',teeth:{}});
const marker = /\n?\[R1:([ps]):([^\]\n]*)\]$/;
export function parseOdontogram(value: string|null|undefined): {text: string; chart: Odontogram; hasChart: boolean} {
  const text = value || ''; const match = marker.exec(text);
  if (!match) return {text,chart:emptyOdontogram(),hasChart:false};
  const mode = match[1] === 's' ? 'primary' : 'permanent'; const teeth: Record<string,ToothEntry> = {};
  try {
    for (const entry of match[2].split(',').filter(Boolean)) {
      const parts = /^(\d{2})=([1-6])(?:~(.*))?$/.exec(entry);
      if (!parts || !dentalRows[mode].flat().includes(Number(parts[1])) || teeth[parts[1]]) throw Error('invalid');
      teeth[parts[1]] = {status:Number(parts[2]), note:decodeURIComponent(parts[3] || '')};
    }
    return {text:text.slice(0,match.index),chart:{mode,teeth},hasChart:true};
  } catch { return {text,chart:emptyOdontogram(),hasChart:false}; }
}
export function serializeOdontogram(text: string, chart: Odontogram): string {
  const entries = Object.entries(chart.teeth).filter(([,entry])=>entry.status>0).sort(([a],[b])=>Number(a)-Number(b));
  if (!entries.length && chart.mode==='permanent') return text;
  return `${text}\n[R1:${chart.mode==='primary'?'s':'p'}:${entries.map(([id,item])=>`${id}=${item.status}${item.note?`~${encodeURIComponent(item.note).replace(/\]/g,'%5D')}`:''}`).join(',')}]`;
}
export const toothColors = ['fill-white','fill-amber-200','fill-red-300','fill-sky-200','fill-slate-400','fill-indigo-200','fill-teal-300'];

// Chỉ thay dòng do sơ đồ quản lý; giữ nguyên các đoạn bác sĩ tự nhập.
export function syncDentalNarrative(text:string, chart:Odontogram):string {
  const manual=text.split('\n').filter(line=>!line.startsWith('Sơ đồ răng: ')).join('\n').trimEnd();
  const descriptions=Object.entries(chart.teeth).filter(([id,entry])=>entry.status>0&&!new RegExp(`Răng\\s*${id}\\b`,'i').test(manual))
    .sort(([a],[b])=>Number(a)-Number(b)).map(([id,entry])=>`Răng ${id}: ${toothStates[entry.status]}${entry.note?` (${entry.note})`:''}`);
  return descriptions.length?`${manual}${manual?'\n':''}Sơ đồ răng: ${descriptions.join('; ')}`:manual;
}
export const parseOdontogramFromConclusion=parseOdontogram;
