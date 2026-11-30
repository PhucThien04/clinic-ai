import type {TriageResult} from '../services/patientTriageService';
export function triageStatusLabel(result:TriageResult):string {
  if(result.metadata?.llmUsed??result.llmUsed)return `Phân tích bởi AI (${result.metadata?.model||'mô hình không xác định'})`;
  const reason=result.metadata?.fallbackReason;
  if(reason==='missing_api_key')return 'Gợi ý nhanh theo quy tắc nha khoa (chưa cấu hình AI_API_KEY)';
  if(reason==='emergency_rules')return 'Cảnh báo khẩn theo quy tắc nha khoa (không chờ AI)';
  return 'Gợi ý nhanh theo quy tắc nha khoa (AI chưa khả dụng)';
}
