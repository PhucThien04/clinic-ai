import API from './api';
import type {PatientExamDetail} from './examinationService';
export interface ExamPrintData {instructions:string[];warning:string;disclaimer:string;llmUsed:boolean;exam:PatientExamDetail;clinicInfo:{TenPhongKham:string;DiaChi:string;SoDienThoai:string;Email:string}}
export const getExamPrintData=async(idHoSoBenhNhan:string)=>(await API.post<ExamPrintData>('/ai/care-guide',{idHoSoBenhNhan},{timeout:30000})).data;
