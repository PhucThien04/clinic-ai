import API from './api';
export interface TriageResult {summary:string;urgency:'urgent'|'routine';warning:string;service:{IdDichVu:string;TenDichVu:string}|null;preparation:string[];disclaimer:string;llmUsed:boolean;metadata?:{llmUsed:boolean;model:string|null;fallbackReason:string|null}}
export const patientTriageService={triage:async(symptoms:string)=>(await API.post<TriageResult>('/ai/triage',{symptoms},{timeout:30000})).data};
