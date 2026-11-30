import type {TriageResult} from '../services/patientTriageService';
export function triageStatusLabel(result:TriageResult):string {
  if(result.metadata?.llmUsed??result.llmUsed)return `Phân tích bởi AI (${result.metadata?.model||'mô hình không xác định'})`;
  const reason=result.metadata?.fallbackReason;
  if(reason==='missing_key')return 'Gợi ý nhanh theo quy tắc nha khoa (chưa cấu hình AI_API_KEY)';
  if(reason==='emergency_rules')return `Cảnh báo khẩn theo quy tắc nha khoa (không chờ AI: ${reason})`;
  if(result.metadata?.llmUsed===false&&reason)return `Gợi ý nhanh theo quy tắc nha khoa (AI tạm gián đoạn: ${reason})`;
  return 'Gợi ý nhanh theo quy tắc nha khoa (AI chưa khả dụng)';
}
