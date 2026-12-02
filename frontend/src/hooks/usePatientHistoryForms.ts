import {useState} from 'react';
import type {FormEvent} from 'react';
import {showToast} from '../utils/toastBus';
import {usePatientHistory} from './usePatientHistory';
import type {PatientProfile,ChronicDiseaseRecord} from './usePatientHistory';
export function usePatientHistoryForms(){
  const {
    profiles,
    chronicDiseases,
    examHistory,
    notification,detailsError,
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
  } = usePatientHistory();

  // Modal Người thân
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditingRelative, setIsEditingRelative] = useState(false);
  const [selectedRelativeId, setSelectedRelativeId] = useState<string>("");
  const [formData, setFormData] = useState({
    HoTen: "",
    MoiQuanHe: "Cha",
    CCCD: "",
    NgaySinh: "",
    GioiTinh: "Nam",
    SoDienThoai: "",
    DiaChi: "",
  });

  // Modal Bệnh nền (Thêm & Sửa)
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [editingHistoryId, setEditingHistoryId] = useState<string | null>(null);
  const [historyData, setHistoryData] = useState({
    TenBenh: "",
    MoTa: "",
    ThoiDiemMac: "",
    TrangThai: "Đang điều trị",
  });

  const notifyError=(message:string)=>{if(message)showToast(message,'error');};
  const [submitting, setSubmitting] = useState(false);

  // --- Xử lý Hồ sơ người thân ---
  const handleOpenAddRelative = () => {
    setIsEditingRelative(false);

    setFormData({
      HoTen: "",
      MoiQuanHe: "Cha",
      CCCD: "",
      NgaySinh: "",
      GioiTinh: "Nam",
      SoDienThoai: "",
      DiaChi: "",
    });
    setIsModalOpen(true);
  };

  const handleOpenEditRelative = (profile: PatientProfile) => {
    setIsEditingRelative(true);

    setSelectedRelativeId(
      profile.IdThongTinNguoiThan || profile.IdHoSoBenhNhan,
    );
    setFormData({
      HoTen: profile.HoTen || "",
      MoiQuanHe: profile.MoiQuanHe || "Cha",
      CCCD: profile.CCCD || "",
      NgaySinh: profile.NgaySinh ? profile.NgaySinh.split("T")[0] : "",
      GioiTinh: profile.GioiTinh || "Nam",
      SoDienThoai: profile.SoDienThoai || "",
      DiaChi: profile.DiaChi || "",
    });
    setIsModalOpen(true);
  };

  const handleDeleteProfile = async (id: string, isSelf: boolean) => {
    if (isSelf) return;
    if (
      window.confirm("Bạn có chắc chắn muốn xóa hồ sơ người thân này không?")
    ) {
      const res = await deleteProfile(id);
      if (!res.success) showToast(res.error||'Không thể xử lý yêu cầu.','error');
    }
  };

  const handleSubmitRelative = async (e: FormEvent) => {
    e.preventDefault();

    setSubmitting(true);

    const res = isEditingRelative
      ? await updateRelativeProfile({
          IdThongTinNguoiThan: selectedRelativeId,
          ...formData,
        })
      : await addRelativeProfile(formData);

    setSubmitting(false);
    if (res.success) {
      setIsModalOpen(false);
    } else {
      notifyError(res.error || "Có lỗi xảy ra");
    }
  };

  // --- Xử lý Bệnh nền (Thêm & Cập nhật) ---
  const handleOpenAddHistory = () => {
    setEditingHistoryId(null);
    setHistoryData({
      TenBenh: "",
      MoTa: "",
      ThoiDiemMac: "",
      TrangThai: "Đang điều trị",
    });
    setIsHistoryModalOpen(true);
  };

  const handleOpenEditHistory = (item: ChronicDiseaseRecord) => {
    setEditingHistoryId(item.IdTienSuBenh);
    setHistoryData({
      TenBenh: item.TenBenh || "",
      MoTa: item.MoTa || "",
      ThoiDiemMac: item.ThoiDiemMac ? item.ThoiDiemMac.split("T")[0] : "",
      TrangThai: item.TrangThai || "Đang điều trị",
    });
    setIsHistoryModalOpen(true);
  };

  const handleSubmitHistory = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const res = editingHistoryId
      ? await updateMedicalHistory(editingHistoryId, historyData)
      : await addMedicalHistory(historyData);
    setSubmitting(false);

    if (res.success) {
      setIsHistoryModalOpen(false);
      setEditingHistoryId(null);
      setHistoryData({
        TenBenh: "",
        MoTa: "",
        ThoiDiemMac: "",
        TrangThai: "Đang điều trị",
      });
    } else {
      showToast(res.error||'Không thể xử lý yêu cầu.','error');
    }
  };

  const handleDeleteHistory = async (idTienSu: string) => {
    if (window.confirm("Bạn có chắc muốn xóa thông tin bệnh nền này không?")) {
      const res = await deleteMedicalHistory(idTienSu);
      if (!res.success) showToast(res.error||'Không thể xử lý yêu cầu.','error');
    }
  };

  return {profiles,chronicDiseases,examHistory,notification,detailsError,selectedProfileId,setSelectedProfileId,loading,currentUser,isModalOpen,setIsModalOpen,isEditingRelative,formData,setFormData,isHistoryModalOpen,setIsHistoryModalOpen,editingHistoryId,historyData,setHistoryData,submitting,handleOpenAddRelative,handleOpenEditRelative,handleDeleteProfile,handleSubmitRelative,handleOpenAddHistory,handleOpenEditHistory,handleSubmitHistory,handleDeleteHistory};
}
