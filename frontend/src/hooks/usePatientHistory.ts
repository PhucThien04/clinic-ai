import {getApiErrorMessage} from '../utils/apiErrors';
import {useSearchParams,useLocation} from 'react-router-dom';
import {useNotificationHighlight} from './useNotificationHighlight';
import {resolveProfileId} from '../utils/profileSelection';
import type {VitalHistoryPoint} from '../utils/vitalChartUtils';
import { useState, useEffect, useCallback, useRef } from "react";
import { authService } from "../services/authService";
import { patientService } from "../services/patientService";
import { getProfileDeletionErrorMessage } from "../utils/patientActionErrors";

export interface PatientProfile {
  ProfileIds?: string[];
  IdHoSoBenhNhan: string;
  LoaiThongTin: number; // 0: Bản thân, 1: Người thân
  IdThongTinNguoiThan?: string;
  MoiQuanHe?: string;
  HoTen?: string;
  NgaySinh?: string;
  GioiTinh?: string;
  SoDienThoai?: string;
  CCCD?: string;
  DiaChi?: string;
}

export interface ChronicDiseaseRecord {
  IdTienSuBenh: string;
  IdHoSoBenhNhan: string;
  TenBenh: string;
  MoTa?: string;
  ThoiDiemMac?: string;
  TrangThai?: string;
  TenNguoiGhiNhan?: string;
}

interface MedicalHistoryRecord extends VitalHistoryPoint {
  IdHoSoBenhNhan: string;
  IdLichDat: string;
  IdChiTietLD: string;
  NgayKham: string;
  GioBatDau?: string;
  TenBacSi: string;
  TenPhongKham?: string;
  LiDoKham?: string;
  TrangThaiLich?: string;
  TrieuChung?: string;
  ChuanDoan?: string;
  KetLuan?: string;
  NhietDo?: number|string|null;
  NhipTho?: number|string|null;
  HuyetAp?: string;
}

export function usePatientHistory() {
  const location=useLocation();
  const [searchParams]=useSearchParams();const requestedProfileId=searchParams.get('profileId');
  const [profiles, setProfiles] = useState<PatientProfile[]>([]);
  const [chronicDiseases, setChronicDiseases] = useState<
    ChronicDiseaseRecord[]
  >([]);
  const [examHistory, setExamHistory] = useState<MedicalHistoryRecord[]>([]);
  const [detailsError,setDetailsError]=useState('');
  const [selectedProfileId, setSelectedProfileId] = useState<string>("");
  const detailsRequest=useRef(0);
  const invalidateDetails=useCallback(()=>{detailsRequest.current++;},[]);
  const [loading, setLoading] = useState(false);
  const notification=useNotificationHighlight({param:'visitId',ids:examHistory.map(row=>row.IdChiTietLD),ready:!loading});
  const currentUser = authService.getCurrentUser();

  const currentUserId=currentUser?.IdTaiKhoan as string|undefined;
  useEffect(()=>{let active=true;const id=resolveProfileId(profiles,requestedProfileId);if(id)queueMicrotask(()=>{if(active)setSelectedProfileId(id);});return()=>{active=false;};},[profiles,requestedProfileId,location.key]);
  const fetchProfiles = useCallback(async () => {
    if (!currentUserId) return;
    try {
      setLoading(true);
      const res = await patientService.getProfiles();
      setProfiles(res.data || []);
      setSelectedProfileId(previous=>previous||res.data?.[0]?.IdHoSoBenhNhan||'');
    } catch (error) {
      console.error("Lỗi tải hồ sơ:", error);
    } finally {
      setLoading(false);
    }
  },[currentUserId]);

  const fetchProfileDetails = useCallback(async (profileId: string) => {
    if (!profileId) return;
    const version=++detailsRequest.current;
    try {
      setLoading(true);
      setExamHistory([]);setChronicDiseases([]);
      setDetailsError('');
      const [resChronic, resExams] = await Promise.allSettled([
        patientService.getHistories(profileId),
        patientService.getExamHistories(profileId),
      ]);
      if(version===detailsRequest.current){
        setChronicDiseases(resChronic.status==='fulfilled'?resChronic.value.data||[]:[]);
        setExamHistory(resExams.status==='fulfilled'?resExams.value.data||[]:[]);
        if(resExams.status==='rejected')setDetailsError(getApiErrorMessage(resExams.reason,'Không thể tải lịch sử khám. Vui lòng thử lại.'));
        else if(resChronic.status==='rejected')setDetailsError(getApiErrorMessage(resChronic.reason,'Không thể tải tiền sử bệnh. Lịch sử khám vẫn được hiển thị.'));
      }
    } catch (error) {
      if(version===detailsRequest.current)setDetailsError(getApiErrorMessage(error,'Không thể tải dữ liệu hồ sơ.'));
    } finally {
      if(version===detailsRequest.current)setLoading(false);
    }
  },[]);

  // Thêm người thân
  const addRelativeProfile = async (relativeData: Partial<PatientProfile>) => {
    if (!currentUser) return { success: false, error: "Chưa đăng nhập" };
    try {
      await patientService.createRelative({
        IdTaiKhoan: currentUser.IdTaiKhoan,
        LoaiThongTin: 1,
        NguoiThan: relativeData,
      });
      await fetchProfiles();
      return { success: true };
    } catch (error: unknown) {
      return {
        success: false,
        error: getApiErrorMessage(error,"Lỗi khi thêm hồ sơ người thân"),
      };
    }
  };

  // Cập nhật người thân
  const updateRelativeProfile = async (relativeData: Partial<PatientProfile>) => {
    try {
      await patientService.updateRelative(relativeData);
      await fetchProfiles();
      return { success: true };
    } catch (error: unknown) {
      return {
        success: false,
        error:
          getApiErrorMessage(error,"Lỗi khi cập nhật hồ sơ người thân"),
      };
    }
  };

  // Xóa hồ sơ người thân
  const deleteProfile = async (idHoSo: string) => {
    try {
      await patientService.deleteProfile(idHoSo);
      if (selectedProfileId === idHoSo) {
        setSelectedProfileId("");
      }
      await fetchProfiles();
      return { success: true };
    } catch (error: unknown) {
      return {
        success: false,
        error: getProfileDeletionErrorMessage(error),
      };
    }
  };

  // Thêm tiền sử bệnh (bệnh nền)
  const addMedicalHistory = async (historyData: {
    TenBenh: string;
    MoTa?: string;
    ThoiDiemMac?: string;
    TrangThai?: string;
  }) => {
    if (!selectedProfileId || !currentUser)
      return { success: false, error: "Thiếu thông tin" };
    try {
      await patientService.createHistory({
        IdHoSoBenhNhan: selectedProfileId,
        IdChiTietLD: null,
        NguoiGhiNhan: currentUser.IdTaiKhoan,
        ...historyData,
      });
      await fetchProfileDetails(selectedProfileId);
      return { success: true };
    } catch (error: unknown) {
      return {
        success: false,
        error: getApiErrorMessage(error,"Lỗi khi thêm bệnh nền"),
      };
    }
  };

  // Cập nhật tiền sử bệnh (bệnh nền)
  const updateMedicalHistory = async (
    idTienSu: string,
    historyData: {
      TenBenh: string;
      MoTa?: string;
      ThoiDiemMac?: string;
      TrangThai?: string;
    },
  ) => {
    try {
      await patientService.updateHistory(idTienSu,historyData);
      await fetchProfileDetails(selectedProfileId);
      return { success: true };
    } catch (error: unknown) {
      return {
        success: false,
        error: getApiErrorMessage(error,"Lỗi khi cập nhật bệnh nền"),
      };
    }
  };

  // Xóa tiền sử bệnh
  const deleteMedicalHistory = async (idTienSu: string) => {
    try {
      await patientService.deleteHistory(idTienSu);
      await fetchProfileDetails(selectedProfileId);
      return { success: true };
    } catch (error: unknown) {
      return {
        success: false,
        error: getApiErrorMessage(error,"Lỗi khi xóa bệnh nền"),
      };
    }
  };

  useEffect(() => {
    let active=true;queueMicrotask(()=>{if(active)void fetchProfiles();});return()=>{active=false;};
  }, [fetchProfiles,location.key]);

  useEffect(() => {
    let active=true;queueMicrotask(()=>{if(active&&selectedProfileId)void fetchProfileDetails(selectedProfileId);});return()=>{active=false;invalidateDetails();};
  }, [selectedProfileId,fetchProfileDetails,invalidateDetails,location.key]);

  return {
    notification,detailsError,
    profiles,
    chronicDiseases,
    examHistory,
    selectedProfileId,
    setSelectedProfileId,
    loading,
    currentUser,
    addRelativeProfile,
    updateRelativeProfile,
    deleteProfile,
    addMedicalHistory,
    updateMedicalHistory,
    deleteMedicalHistory,
  };
}
