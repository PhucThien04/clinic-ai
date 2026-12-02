import {showToast} from '../utils/toastBus';
import {eventTimeError,vietnamDateTimeInput} from '../utils/managementTime';
import {useCallback,useEffect,useState} from 'react';
import {useSearchParams,useLocation} from 'react-router-dom';
import type {FormEvent} from 'react';
import {clinicManageService} from '../services/clinicManageService';
import type {ClinicService,ClinicEvent,ClinicPayload,ServicePayload,EventPayload} from '../services/clinicManageService';
import {clinicalError} from '../utils/clinicalExamUtils';
import {useManagementAction} from './useManagementAction';
import {usePagination} from './usePagination';
import {useNotificationHighlight} from './useNotificationHighlight';
const emptyInfo:ClinicPayload={TenPhongKham:'',DiaChi:'',SoDienThoai:'',Email:'',GioiThieu:'',GioMoCua:'',GioDongCua:''};
const emptyService:ServicePayload={HinhAnh:'',TenDichVu:'',MoTa:'',Gia:'0',TrangThai:'Hiển thị'};
const emptyEvent:EventPayload={HinhAnh:'',TieuDe:'',NoiDung:'',TrangThai:'Hiển thị',ThoiGianBatDau:'',ThoiGianKetThuc:''};
export function useClinicManagement(){
  const location=useLocation();
  const [searchParams,setSearchParams]=useSearchParams();
  const [analyticsVersion,setAnalyticsVersion]=useState(0);
  const requestedTab=searchParams.get('tab')||(searchParams.has('serviceId')?'services':searchParams.has('eventId')?'events':'info');const tab=requestedTab==='services'||requestedTab==='events'||requestedTab==='analytics'?requestedTab:'info';
  const [uploadingMedia,setUploadingMedia]=useState(false);const action=useManagementAction();const {setError}=action;const [loading,setLoading]=useState(false);
  const [info,setInfo]=useState(emptyInfo);const [services,setServices]=useState<ClinicService[]>([]);const [events,setEvents]=useState<ClinicEvent[]>([]);
  const servicePagination=usePagination(services,15);
  const eventPagination=usePagination(events,10);
  const serviceNotification=useNotificationHighlight({param:'serviceId',ids:services.map(row=>row.IdDichVu),ready:!loading,enabled:tab==='services',pageSize:15,currentPage:servicePagination.currentPage,onPageChange:servicePagination.onPageChange});
  const eventNotification=useNotificationHighlight({param:'eventId',ids:events.map(row=>row.IdSuKien),ready:!loading,enabled:tab==='events',pageSize:10,currentPage:eventPagination.currentPage,onPageChange:eventPagination.onPageChange});
  const [serviceForm,setServiceForm]=useState(emptyService);const [eventForm,setEventForm]=useState(emptyEvent);
  const [editingId,setEditingId]=useState<string|null>(null);const [formOpen,setFormOpen]=useState(false);
  const load=useCallback(async()=>{setLoading(true);try{
    const [clinic,services,events]=await Promise.all([clinicManageService.getInfo(),clinicManageService.getServices(),clinicManageService.getEvents()]);
    setInfo(clinic?{TenPhongKham:clinic.TenPhongKham,DiaChi:clinic.DiaChi,SoDienThoai:clinic.SoDienThoai,Email:clinic.Email,GioiThieu:clinic.GioiThieu||'',GioMoCua:clinic.GioMoCua?.slice(0,5)||'',GioDongCua:clinic.GioDongCua?.slice(0,5)||''}:emptyInfo);
    setServices(services);setEvents(events);setError('');
  }catch(error){setError(clinicalError(error));}finally{setLoading(false);setAnalyticsVersion(version=>version+1);}},[setError]);
  useEffect(()=>{let active=true;queueMicrotask(()=>{if(active)void load();});return()=>{active=false;};},[load,location.key]);
  const changeInfo=(name:string,value:string)=>setInfo(previous=>({...previous,[name]:value}));
  const changeService=(name:string,value:string)=>setServiceForm(previous=>({...previous,[name]:value}));
  const changeEvent=(name:string,value:string)=>setEventForm(previous=>({...previous,[name]:value}));
  const openService=(row?:ClinicService)=>{setEditingId(row?.IdDichVu||null);setServiceForm(row?{HinhAnh:row.HinhAnh||'',TenDichVu:row.TenDichVu,MoTa:row.MoTa||'',Gia:row.Gia,TrangThai:row.TrangThai}:emptyService);setFormOpen(true);setError('');};
  const openEvent=(row?:ClinicEvent)=>{setEditingId(row?.IdSuKien||null);setEventForm(row?{HinhAnh:row.HinhAnh||'',TieuDe:row.TieuDe,NoiDung:row.NoiDung,TrangThai:row.TrangThai,ThoiGianBatDau:row.ThoiGianBatDau?.slice(0,16)||'',ThoiGianKetThuc:row.ThoiGianKetThuc?.slice(0,16)||''}:emptyEvent);setFormOpen(true);setError('');};
  const saveInfo=async(event:FormEvent)=>{event.preventDefault();if(uploadingMedia)return;if(await action.runAction(()=>clinicManageService.saveInfo(info),'Đã lưu thông tin phòng khám.'))await load();};
  const saveService=async(event:FormEvent)=>{event.preventDefault();if(uploadingMedia)return;if(await action.runAction(()=>clinicManageService.saveService(editingId,serviceForm),'Đã lưu dịch vụ.')){setFormOpen(false);await load();}};
  const originalEvent=events.find(row=>row.IdSuKien===editingId);
  const preserveTime=(value:string,original?:string|null)=>original&&value===original.slice(0,16)?original:value;
  const eventPayload={...eventForm,ThoiGianBatDau:preserveTime(eventForm.ThoiGianBatDau,originalEvent?.ThoiGianBatDau),ThoiGianKetThuc:preserveTime(eventForm.ThoiGianKetThuc,originalEvent?.ThoiGianKetThuc)};
  const warnEventTime=()=>{const warning=eventTimeError(eventPayload.ThoiGianBatDau,eventPayload.ThoiGianKetThuc,originalEvent?.ThoiGianBatDau||'',!!editingId);if(warning)showToast(warning,'warning');return !warning;};
  const saveEvent=async(event:FormEvent)=>{
    event.preventDefault();if(uploadingMedia||!warnEventTime())return;
    if(await action.runAction(()=>clinicManageService.saveEvent(editingId,eventPayload),'Đã lưu sự kiện.')){setFormOpen(false);await load();}
  };
  const deleteService=async(id:string)=>{
    if(!window.confirm('Xóa dịch vụ này?'))return;
    if(await action.runAction(()=>clinicManageService.deleteService(id),'Đã xóa dịch vụ.'))await load();
  };
  const deleteEvent=async(id:string)=>{
    if(!window.confirm('Xóa sự kiện này?'))return;
    if(await action.runAction(()=>clinicManageService.deleteEvent(id),'Đã xóa sự kiện.'))await load();
  };
  useEffect(()=>{let active=true;queueMicrotask(()=>{if(active){setFormOpen(false);setEditingId(null);setError('');}});return()=>{active=false;};},[tab,setError]);
  const switchTab=(tab:string)=>{const params=new URLSearchParams(searchParams);if(tab==='info')params.delete('tab');else params.set('tab',tab);setSearchParams(params);};
  const originalEventStart=originalEvent?.ThoiGianBatDau?.slice(0,16)||'';
  const currentEventTimeMin=vietnamDateTimeInput();
  const eventStartMin=editingId&&originalEventStart&&originalEventStart===eventForm.ThoiGianBatDau&&originalEventStart<currentEventTimeMin?originalEventStart:currentEventTimeMin;
  return {...action,warnEventTime,eventStartMin,serviceNotification,eventNotification,servicePagination,eventPagination,analyticsVersion,uploadingMedia,setUploadingMedia,deleteService,deleteEvent,tab,switchTab,loading,info,services,events,serviceForm,eventForm,editingId,formOpen,setFormOpen,changeInfo,changeService,changeEvent,openService,openEvent,saveInfo,saveService,saveEvent,load};
}
