import type {FormEvent} from 'react';
import {getApiErrorMessage} from '../utils/apiErrors';
import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { isAxiosError } from "axios";
import { patientService } from "../services/patientService";
import { getClinicTimestamp } from "../utils/dateUtils";
import { authService } from "../services/authService";
import { appointmentService } from "../services/appointmentService";
import { getCancellationErrorMessage } from "../utils/patientActionErrors";
import {appointmentTabs,matchesAppointmentStatus,appointmentTiming,CANCELLATION_CUTOFF_MS,cancellationCutoffMessage} from '../utils/appointmentStatus';
import {resolveProfileId} from '../utils/profileSelection';
import type {AppointmentTab} from '../utils/appointmentStatus';

import {clinicService} from '../services/clinicService';
import type {ServiceItem} from '../services/clinicService';
import {availableBookingSchedules,filterBookingSchedules,serviceBookingReason,bookingSchedulesForDate,parseBookingReason,initialBookingDate} from '../utils/bookingFilters';
import type {BookingSchedule as ScheduleItem} from '../utils/bookingFilters';
import {normalizeClinicalSearch,getVietnamToday} from '../utils/clinicalExamUtils';
import {useNotificationHighlight} from './useNotificationHighlight';

interface AppointmentItem {
  IdChiTietLD: string;
  IdLichDat: string;
  NgayLamViec: string;
  GioBatDau: string;
  GioKetThuc: string;
  TenPhongKham: string;
  TenBacSi: string;
  LiDoKham: string;
  TrangThai: string;
  IdLichLamViec?: string;
  IdHoSoBenhNhan: string;
}

export interface PatientProfile {
  ProfileIds?: string[];
  IdHoSoBenhNhan: string;
  HoTen: string;
  LoaiThongTin: number;
  MoiQuanHe?: string;
}

export const usePatientBooking = () => {
  const currentUser = authService.getCurrentUser();
  const location = useLocation();
  const navigate = useNavigate();

  const [schedules, setSchedules] = useState<ScheduleItem[]>([]);
  const [profiles, setProfiles] = useState<PatientProfile[]>([]);
  const [appointments, setAppointments] = useState<AppointmentItem[]>([]);
  const [bookedScheduleIds, setBookedScheduleIds] = useState<Set<string>>(
    new Set(),
  );

  const [services,setServices]=useState<ServiceItem[]>([]);
  const [doctorSearch,setDoctorSearch]=useState('');
  const [serviceFilter,setServiceFilter]=useState('');
  const [eventFilter,setEventFilter]=useState('');
  const [dataLoaded,setDataLoaded]=useState(false);
  const handledReason=useRef<string|null>(null);
  const autoReason=useRef('');
  const [selectedDate, setSelectedDate] = useState<string>(getVietnamToday);
  const [selectedScheduleId, setSelectedScheduleId] = useState<string>("");
  const [selectedProfile, setSelectedProfile] = useState<string>("");
  const [liDoKham, setLiDoKham] = useState<string>("");

  const [status, setStatus] = useState<{
    type: "success" | "error" | "";
    msg: string;
  }>({ type: "", msg: "" });
  const [cancelStatus, setCancelStatus] = useState<{
    id: string;
    type: "success" | "error";
    msg: string;
  }>({ id: "", type: "success", msg: "" });
  const [loading, setLoading] = useState<boolean>(false);
  const [editingAppointment, setEditingAppointment] = useState<AppointmentItem | null>(null);
  const [editScheduleId, setEditScheduleId] = useState('');
  const [editReason, setEditReason] = useState('');
  const [editError, setEditError] = useState('');

  const bookingParams=new URLSearchParams(location.search);
  const preferredDoctor=bookingParams.get('doctorId')||'';
  const queryReason=bookingParams.get('reason')?.slice(0,255)||'';
  const incomingReason=queryReason||(typeof location.state?.defaultReason==='string'?location.state.defaultReason.slice(0,255):'');
  const requestedProfileId=bookingParams.get('profileId');
  useEffect(()=>{let active=true;const id=resolveProfileId(profiles,requestedProfileId);if(id)queueMicrotask(()=>{if(active)setSelectedProfile(id);});return()=>{active=false;};},[profiles,requestedProfileId,location.key]);
  useEffect(() => {
    let active=true;
    if(incomingReason)queueMicrotask(()=>{
      if(!active)return;
      setLiDoKham(incomingReason);
      if(handledReason.current!==incomingReason){
        const intent=parseBookingReason(incomingReason);
        setServiceFilter(intent.service);setEventFilter(intent.event);
      }
    });
    return()=>{active=false;};
  }, [incomingReason]);

  const currentUserId=currentUser?.IdTaiKhoan as string|undefined;
  const fetchData = useCallback(async () => {
    if (!currentUserId) return;
    try {
      const [resSched, resApt, resProf, resAllApt, resServices] = await Promise.all([
        appointmentService.getSchedules(),
        appointmentService.getAppointments(),
        patientService.getProfiles(),
        appointmentService.getOccupiedSchedules(),
        clinicService.getServices(),
      ]);

      setServices(resServices.data||[]);
      setDataLoaded(true);
      setSchedules(resSched.data || []);
      setAppointments(resApt.data || []);

      const bookedSet = new Set<string>();
      const allAppts = [...(resAllApt.data || []), ...(resApt.data || [])];
      allAppts.forEach((a: {IdLichLamViec?:string;TrangThai?:string}) => {
        if (a.IdLichLamViec && a.TrangThai !== "Đã hủy")
          bookedSet.add(a.IdLichLamViec);
      });
      setBookedScheduleIds(bookedSet);

      let profData: PatientProfile[] = resProf.data || [];
      let hasSelf = false;
      profData = profData.filter((p) => {
        if (p.LoaiThongTin === 0) {
          if (hasSelf) return false;
          hasSelf = true;
        }
        return true;
      });
      setProfiles(profData);
      setSelectedProfile(previous=>previous||profData[0]?.IdHoSoBenhNhan||'');
    } catch (err) {
      setStatus({type:'error',msg:getApiErrorMessage(err,'Không thể tải dữ liệu đặt lịch. Vui lòng thử lại.')});
    }
  },[currentUserId]);

  useEffect(() => {let active=true;queueMicrotask(()=>{if(active)void fetchData();});return()=>{active=false;};}, [fetchData,location.key]);

  const [now,setNow]=useState(Date.now);
  useEffect(()=>{const timer=window.setInterval(()=>setNow(Date.now()),1000);return()=>window.clearInterval(timer);},[]);
  const availableSchedules=useMemo(()=>availableBookingSchedules(schedules,bookedScheduleIds,now),[schedules,bookedScheduleIds,now]);
  const doctors=Array.from(new Map(availableSchedules.filter(row=>row.IdBacSi).map(row=>[row.IdBacSi!,{id:row.IdBacSi!,name:row.TenBacSi}])).values());
  const relevantSchedules=useMemo(()=>filterBookingSchedules(availableSchedules,preferredDoctor,doctorSearch,serviceFilter,eventFilter),[availableSchedules,preferredDoctor,doctorSearch,serviceFilter,eventFilter]);
  useEffect(()=>{
    if(!dataLoaded||!incomingReason||handledReason.current===incomingReason)return;
    let active=true;
    queueMicrotask(()=>{
      if(!active||handledReason.current===incomingReason)return;
      handledReason.current=incomingReason;
      const intent=parseBookingReason(incomingReason,services);
      setServiceFilter(intent.service);setEventFilter(intent.event);setSelectedScheduleId('');
      if(intent.service)autoReason.current=incomingReason;
      if(intent.service||intent.event){
        const dates=Array.from(new Set(filterBookingSchedules(availableSchedules,preferredDoctor,doctorSearch,intent.service,intent.event).map(row=>row.NgayLamViec.split('T')[0]))).sort();
        setSelectedDate(initialBookingDate(dates,getVietnamToday()));
      }
    });
    return()=>{active=false;};
  },[dataLoaded,incomingReason,services,availableSchedules,preferredDoctor,doctorSearch]);
  const availableDates=Array.from(new Set(relevantSchedules.map(row=>row.NgayLamViec.split('T')[0]))).sort();
  const effectiveDate=selectedDate;
  const filteredSchedules=bookingSchedulesForDate(relevantSchedules,effectiveDate);
  const effectiveScheduleId=filteredSchedules.some(row=>row.IdLichLamViec===selectedScheduleId)?selectedScheduleId:'';
  const changeDoctor=(id:string)=>{
    handledReason.current=incomingReason||'';
    const params=new URLSearchParams(location.search);if(id)params.set('doctorId',id);else params.delete('doctorId');
    setSelectedScheduleId('');navigate({pathname:location.pathname,search:params.toString()},{replace:true,state:location.state});
  };
  const changeServiceFilter=(value:string)=>{
    handledReason.current=incomingReason||'';
    setServiceFilter(value);setSelectedScheduleId('');
    const selected=services.find(row=>normalizeClinicalSearch(row.TenDichVu)===normalizeClinicalSearch(value));
    const reason=selected?serviceBookingReason(liDoKham,autoReason.current,selected.TenDichVu):null;
    if(reason!==null){autoReason.current=reason;setLiDoKham(reason);}
  };
  const resetFilters=()=>{setSelectedDate(getVietnamToday());setDoctorSearch('');setServiceFilter('');setEventFilter('');setSelectedScheduleId('');changeDoctor('');};
  const clearEventFilter=()=>{handledReason.current=incomingReason||'';setEventFilter('');setSelectedScheduleId('');};
  const selectDate=(date:string)=>{handledReason.current=incomingReason||'';setSelectedDate(date);setSelectedScheduleId('');};

  const handleBooking = async (e: FormEvent) => {
    e.preventDefault();
    if (!effectiveScheduleId || !selectedProfile) {
      setStatus({
        type: "error",
        msg: "Vui lòng chọn ca khám và hồ sơ bệnh nhân!",
      });
      return;
    }

    setStatus({ type: "", msg: "" });
    setLoading(true);

    try {
      await appointmentService.createAppointment({
        IdHoSoBenhNhan: selectedProfile,
        IdLichLamViec: effectiveScheduleId,
        LiDoKham: liDoKham,
      });

      setStatus({ type: "success", msg: "Đặt lịch khám thành công!" });
      setSelectedScheduleId("");
      fetchData();
    } catch (err: unknown) {
      setStatus({
        type: "error",
        msg: getApiErrorMessage(err,"Lỗi khi đặt lịch khám!"),
      });
    } finally {
      setLoading(false);
    }
  };

  const canEditAppointment=(appointment:AppointmentItem)=>appointmentTiming(appointment,now).canModify;

  const editSchedules = schedules.filter(schedule => schedule.TrangThai === 'Hoạt động'
    && getClinicTimestamp(schedule.NgayLamViec, schedule.GioBatDau) - now >= CANCELLATION_CUTOFF_MS
    && (!bookedScheduleIds.has(schedule.IdLichLamViec) || schedule.IdLichLamViec === editingAppointment?.IdLichLamViec));

  const openEditAppointment = (appointment: AppointmentItem) => {
    if(!appointmentTiming(appointment,Date.now()).canModify)return;
    setEditingAppointment(appointment);
    setEditScheduleId(appointment.IdLichLamViec || '');
    setEditReason(appointment.LiDoKham || '');
    setEditError('');
  };

  const closeEditAppointment = () => { if (!loading) setEditingAppointment(null); };

  const saveAppointment = async (event: FormEvent) => {
    event.preventDefault();
    if (!editingAppointment || !editScheduleId) return;
    if(!appointmentTiming(editingAppointment,Date.now()).canModify){setEditError(cancellationCutoffMessage);return;}
    setLoading(true);
    setEditError('');
    try {
      await appointmentService.updateAppointment(editingAppointment.IdChiTietLD, {
        IdLichLamViec: editScheduleId, LiDoKham: editReason,
      });
      setEditingAppointment(null);
      setStatus({ type: 'success', msg: 'Cập nhật lịch khám thành công!' });
      await fetchData();
    } catch (error: unknown) {
      setEditError(isAxiosError<{ error?: string }>(error)
        ? getApiErrorMessage(error,'Không thể đổi lịch. Vui lòng thử lại.')
        : 'Không thể đổi lịch. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const cancelAppointment = async (idChiTietLD: string) => {
    const appointment=appointments.find(row=>row.IdChiTietLD===idChiTietLD);
    if(!appointment||!appointmentTiming(appointment,Date.now()).canModify){setCancelStatus({id:idChiTietLD,type:'error',msg:cancellationCutoffMessage});return;}
    if (
      !window.confirm(
        "Bạn có chắc chắn muốn hủy lịch hẹn này không? (Lưu ý: Chỉ cho phép hủy trước 6 tiếng)",
      )
    ) {
      return;
    }

    setLoading(true);
    setCancelStatus({ id: idChiTietLD, type: "success", msg: "" });

    try {
      await appointmentService.cancelAppointment(idChiTietLD);
      setCancelStatus({
        id: idChiTietLD,
        type: "success",
        msg: "Hủy lịch thành công!",
      });
      fetchData();
    } catch (err: unknown) {
      setCancelStatus({
        id: idChiTietLD,
        type: "error",
        msg: getCancellationErrorMessage(err),
      });
    } finally {
      setLoading(false);
      setTimeout(
        () => setCancelStatus({ id: "", type: "success", msg: "" }),
        6000,
      );
    }
  };

  const [appointmentTab,setAppointmentTab]=useState<AppointmentTab>('all');
  const notification=useNotificationHighlight({param:'appointmentId',ids:appointments.map(row=>row.IdChiTietLD)});
  useEffect(()=>{let active=true;if(notification.targetId)queueMicrotask(()=>{if(active)setAppointmentTab('all');});return()=>{active=false;};},[notification.targetId,notification.navigationKey]);
  const appointmentStatusTabs=useMemo(()=>appointmentTabs.map(tab=>({...tab,count:appointments.filter(appointment=>matchesAppointmentStatus(appointment,tab.value,now)).length})),[appointments,now]);
  const filteredAppointments=useMemo(()=>appointments.filter(appointment=>matchesAppointmentStatus(appointment,appointmentTab,now)),[appointments,appointmentTab,now]);
  return {
    preferredDoctor,clearDoctorPreference:()=>changeDoctor(''),changeDoctor,doctorSearch,setDoctorSearch:(value:string)=>{handledReason.current=incomingReason||'';setDoctorSearch(value);setSelectedScheduleId('');},doctors,services,serviceFilter,changeServiceFilter,eventFilter,clearEventFilter,
    notification,resetFilters,hasFilters:!!(effectiveDate!==getVietnamToday()||preferredDoctor||doctorSearch||serviceFilter||eventFilter),
    serviceFilterEmpty:!!serviceFilter&&!relevantSchedules.length,today:getVietnamToday(),
    getAppointmentTiming:(appointment:AppointmentItem)=>appointmentTiming(appointment,now),
    appointmentTab,setAppointmentTab,appointmentStatusTabs,filteredAppointments,
    profiles,
    availableDates,
    filteredSchedules,
    bookedScheduleIds,
    selectedDate:effectiveDate,
    setSelectedDate:selectDate,
    selectedScheduleId:effectiveScheduleId,
    setSelectedScheduleId,
    selectedProfile,
    setSelectedProfile,
    liDoKham,
    setLiDoKham,
    filterKeyword:serviceFilter,
    status,
    loading,
    handleBooking,
    cancelAppointment,
    cancelStatus,
    canEditAppointment, editingAppointment, editSchedules, editScheduleId, setEditScheduleId,
    editReason, setEditReason, editError, openEditAppointment, closeEditAppointment, saveAppointment,
  };
};
