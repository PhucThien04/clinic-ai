import {useState} from 'react';
import type {FormEvent} from 'react';
import type {WorkSchedule} from '../services/staffService';
import {scheduleService} from '../services/scheduleService';
import {useManagementAction} from './useManagementAction';
import {getVietnamToday} from '../utils/clinicalExamUtils';
import {getClinicTimestamp} from '../utils/dateUtils';
import {authService} from '../services/authService';
export function useShiftRequestActions(onSaved:()=>Promise<void>){
  const action=useManagementAction();const [selected,setSelected]=useState<WorkSchedule|null>(null);const [decision,setDecision]=useState('request');
  const [form,setForm]=useState({action:'reschedule',mode:'reschedule',newDate:getVietnamToday(),newStart:'08:00',newEnd:'08:30',reason:'',staffNote:'',IdBacSi:''});
  const open=(row:WorkSchedule,target:string)=>{const request=row.YeuCauDoiLich;setSelected(row);setDecision(target);setForm({action:'reschedule',mode:(row.SoLichDat||0)>0?'reassign':request?.action||'reschedule',newDate:request?.newDate||row.NgayLamViec,newStart:request?.newStart||row.GioBatDau.slice(0,5),newEnd:request?.newEnd||row.GioKetThuc.slice(0,5),reason:'',staffNote:'',IdBacSi:''});};
  const submit=async(event:FormEvent)=>{event.preventDefault();if(!selected)return;
    if(await action.runAction(()=>decision==='request'?scheduleService.request(selected.IdLichLamViec,form):scheduleService.resolve(selected.IdLichLamViec,{decision,...form,NgayLamViec:form.newDate,GioBatDau:form.newStart,GioKetThuc:form.newEnd}),decision==='request'?'Đã gửi yêu cầu đổi lịch.':decision==='approve'?'Đã duyệt yêu cầu đổi lịch.':'Đã từ chối yêu cầu đổi lịch.')){setSelected(null);await onSaved();}
  };
  const cancel=async(row:WorkSchedule)=>{if(window.confirm('Hủy yêu cầu đang chờ duyệt?')&&await action.runAction(()=>scheduleService.cancel(row.IdLichLamViec),'Đã hủy yêu cầu.'))await onSaved();};
  return {...action,selected,decision,form,open,submit,cancel,close:()=>setSelected(null),change:(name:string,value:string)=>setForm(previous=>({...previous,[name]:value})),today:getVietnamToday(),canRequest:(row:WorkSchedule)=>row.IdBacSi===authService.getCurrentUser()?.IdTaiKhoan&&getClinicTimestamp(row.NgayLamViec,row.GioBatDau)>Date.now()};
}
