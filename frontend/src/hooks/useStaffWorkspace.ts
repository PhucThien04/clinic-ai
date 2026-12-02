import {showToast} from '../utils/toastBus';
import {scheduleTimeError} from '../utils/managementTime';
import {usePagination} from './usePagination';
import {staffAppointmentView,staffAppointmentStatuses,staffScheduleView} from '../utils/staffAppointmentFilters';
import {useCallback,useEffect,useMemo,useRef,useState} from 'react';
import {useLocation,useSearchParams} from 'react-router-dom';
import type {FormEvent} from 'react';
import {staffService} from '../services/staffService';
import type {ManagedAppointment,WorkSchedule,ScheduleResources,SchedulePayload} from '../services/staffService';
import {clinicalError,getVietnamToday} from '../utils/clinicalExamUtils';
import {useManagementAction} from './useManagementAction';
import {useNotificationHighlight} from './useNotificationHighlight';
const emptySchedule:SchedulePayload={IdBacSi:'',IdPhongKham:'',NgayLamViec:getVietnamToday(),GioBatDau:'08:00',GioKetThuc:'08:30',TrangThai:'Hoạt động',GhiChu:''};
export function useStaffWorkspace(){
  const location=useLocation();const [searchParams]=useSearchParams();const requestedTab=searchParams.get('tab');
  const requestId=useRef(0);
  const statusAction=useRef(false);
  const action=useManagementAction();const {setError}=action;const [tab,setTab]=useState('appointments');
  const [date,setDate]=useState('');const [status,setStatus]=useState('');const [search,setSearch]=useState('');
  const [selectedDoctor,setSelectedDoctor]=useState('');
  const [scheduleDate,setScheduleDate]=useState(getVietnamToday);
  const [appointments,setAppointments]=useState<ManagedAppointment[]>([]);const [schedules,setSchedules]=useState<WorkSchedule[]>([]);
  const [resources,setResources]=useState<ScheduleResources>({doctors:[],clinics:[]});const [loading,setLoading]=useState(false);
  const [editingId,setEditingId]=useState<string|null>(null);const [formOpen,setFormOpen]=useState(false);const [form,setForm]=useState(emptySchedule);
  const load=useCallback(async()=>{const current=++requestId.current;setLoading(true);try{
    const [appointments,schedules,resources]=await Promise.all([staffService.getAppointments({}),staffService.getSchedules(),staffService.getResources()]);
    if(current!==requestId.current)return;
    setAppointments(appointments);setSchedules(schedules);setResources(resources);setError('');
  }catch(error){if(current===requestId.current)setError(clinicalError(error));}finally{if(current===requestId.current)setLoading(false);}},[setError]);
  const invalidate=useCallback(()=>{requestId.current++;},[]);
  useEffect(()=>{let active=true;queueMicrotask(()=>{if(active)void load();});return()=>{active=false;invalidate();};},[load,invalidate,location.key]);
  const appointmentView=useMemo(()=>staffAppointmentView(appointments,date,search,status,selectedDoctor),[appointments,date,search,status,selectedDoctor]);
  const filteredAppointments=appointmentView.items;
  const appointmentPagination=usePagination(filteredAppointments,10,JSON.stringify([date,status,search,selectedDoctor]));
  const availableScheduleDates=useMemo(()=>Array.from(new Set([getVietnamToday(),scheduleDate,...schedules.map(row=>row.NgayLamViec)])).sort(),[schedules,scheduleDate]);
  const scheduleDoctors=useMemo(()=>Array.from(new Map([...resources.doctors.map(row=>({id:row.IdTaiKhoan,name:row.HoTen})),...schedules.map(row=>({id:row.IdBacSi,name:row.TenBacSi}))].map(row=>[row.id,row])).values()).sort((a,b)=>a.name.localeCompare(b.name)),[resources.doctors,schedules]);
  const filteredSchedules=useMemo(()=>staffScheduleView(schedules,scheduleDate,selectedDoctor),[schedules,scheduleDate,selectedDoctor]);
  const appointmentNotification=useNotificationHighlight({param:'appointmentId',ids:filteredAppointments.map(row=>row.IdChiTietLD),ready:!loading,enabled:tab==='appointments',pageSize:10,currentPage:appointmentPagination.currentPage,onPageChange:appointmentPagination.onPageChange});
  const scheduleNotification=useNotificationHighlight({param:'scheduleId',ids:filteredSchedules.map(row=>row.IdLichLamViec),ready:!loading,enabled:tab==='schedules'});
  const targetDate=scheduleNotification.params.date||schedules.find(row=>row.IdLichLamViec===scheduleNotification.targetId)?.NgayLamViec||'';
  useEffect(()=>{
    let active=true;
    queueMicrotask(()=>{if(!active)return;
      if(requestedTab==='shift-requests'){setTab('shift-requests');}
      else if(appointmentNotification.targetId){setTab('appointments');setSelectedDoctor('');setDate('');setStatus('');setSearch('');}
      else if(scheduleNotification.targetId||scheduleNotification.params.tab==='schedules'){
        setTab('schedules');setSearch('');setSelectedDoctor('');if(targetDate)setScheduleDate(targetDate);
      }else if(appointmentNotification.params.tab==='appointments')setTab('appointments');
    });
    return()=>{active=false;};
  },[requestedTab,appointmentNotification.navigationKey,appointmentNotification.targetId,appointmentNotification.params.tab,scheduleNotification.targetId,scheduleNotification.params.tab,targetDate]);
  const updateStatus=async(row:ManagedAppointment,target:string)=>{
    if(statusAction.current)return;
    if(target==='Đã hủy'&&!window.confirm(`Hủy lịch khám của ${row.TenBenhNhan||row.IdHoSoBenhNhan}?`))return;
    statusAction.current=true;
    try{await action.runAction(async()=>{await staffService.updateStatus(row.IdChiTietLD.trim(),target);await load();},'Đã cập nhật lịch đặt.');}
    finally{statusAction.current=false;}
  };
  const openSchedule=(row?:WorkSchedule)=>{setEditingId(row?.IdLichLamViec||null);setForm(row?{IdBacSi:row.IdBacSi,IdPhongKham:row.IdPhongKham,NgayLamViec:row.NgayLamViec,GioBatDau:row.GioBatDau.slice(0,5),GioKetThuc:row.GioKetThuc.slice(0,5),TrangThai:row.TrangThai,GhiChu:row.GhiChu||''}:{...emptySchedule,NgayLamViec:scheduleDate,IdBacSi:resources.doctors[0]?.IdTaiKhoan||'',IdPhongKham:resources.clinics[0]?.IdPhongKham||''});setFormOpen(true);setError('');};
  const warnScheduleTime=()=>{const warning=scheduleTimeError(form.NgayLamViec,form.GioBatDau);if(warning)showToast(warning,'warning');return !warning;};
  const saveSchedule=async(event:FormEvent)=>{event.preventDefault();if(!warnScheduleTime())return;if(await action.runAction(()=>staffService.saveSchedule(editingId,form),'Đã lưu ca làm việc.')){setFormOpen(false);await load();}};
  const changeForm=(name:string,value:string)=>setForm(previous=>({...previous,[name]:value}));
  return {...action,highlightedScheduleId:searchParams.get('scheduleId')||'',shiftSchedules:schedules.filter(row=>row.YeuCauDoiLich),pendingShifts:schedules.filter(row=>row.YeuCauDoiLich?.status==='pending').length,warnScheduleTime,selectedDoctor,setSelectedDoctor,scheduleDoctors,appointmentPagination,appointmentStatusOptions:staffAppointmentStatuses,appointmentCounts:appointmentView.counts,today:getVietnamToday(),appointmentNotification,scheduleNotification,tab,setTab,date,setDate,scheduleDate,setScheduleDate,availableScheduleDates,status,setStatus,search,setSearch,loading,filteredAppointments,filteredSchedules,resources,editingId,formOpen,setFormOpen,form,changeForm,load,updateStatus,openSchedule,saveSchedule};
}
