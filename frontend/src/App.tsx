const DoctorSchedules=lazy(()=>import('./pages/doctor/DoctorSchedules'));
const Overview=lazy(()=>import('./pages/Overview'));
import {ToastViewport} from './components/common/ToastViewport';
import React,{lazy,Suspense} from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import {PublicAccess} from "./components/common/PublicAccess";
import Home from "./pages/home/Home";
import Register from "./pages/auth/Register";
import Login from "./pages/auth/Login";
import NurseExam from "./pages/nurse/NurseExam";
import ServicesPage from "./pages/home/ServicesPage/ServicesPage";
import EventsPage from "./pages/home/EventsPage/EventsPage";
const Profile=lazy(()=>import('./pages/auth/Profile'));
import PatientAppointments from "./pages/patient/PatientAppointments";
import StaffWorkspace from './pages/staff/StaffWorkspace';
import AdminUsers from './pages/admin/AdminUsers';
import {ClinicalAccess} from './components/clinical/ClinicalAccess';
const DoctorExam=lazy(()=>import('./pages/doctor/DoctorExam'));
const PatientMedicalHistory=lazy(()=>import('./pages/patient/PatientMedicalHistory'));
const ClinicManagement=lazy(()=>import('./pages/owner/ClinicManagement'));

export default function App(): React.JSX.Element {
  return (
    <Router>
      <ToastViewport/>
      <Suspense fallback={<p role="status" className="p-6 text-sky-600">Đang tải...</p>}><Routes><Route path="/doctor/schedules" element={<ClinicalAccess roles={['Bác sĩ']}><DoctorSchedules/></ClinicalAccess>}/>
        {([['doctor','Bác sĩ'],['nurse','Y tá'],['staff','Nhân viên'],['admin','Admin'],['owner','Chủ phòng khám']] as const).map(([actor,role])=><Route key={actor} path={`/${actor}/overview`} element={<ClinicalAccess roles={[role]}><Overview key={actor}/></ClinicalAccess>}/>)}
        <Route path="/doctor/history" element={<ClinicalAccess roles={['Bác sĩ']}><Suspense fallback={<p>Đang tải lịch sử...</p>}><DoctorExam key="history"/></Suspense></ClinicalAccess>}/>
        <Route path="/nurse/history" element={<ClinicalAccess roles={['Y tá']}><NurseExam key="history"/></ClinicalAccess>}/>
        {/* Các trang Public sử dụng Main Layout (Header/Footer) */}
        <Route
          path="/"
          element={
            <PublicAccess>
              <Home />
            </PublicAccess>
          }
        />
        <Route
          path="/dich-vu"
          element={
            <PublicAccess>
              <ServicesPage />
            </PublicAccess>
          }
        />
        <Route
          path="/su-kien"
          element={
            <PublicAccess>
              <EventsPage />
            </PublicAccess>
          }
        />

        {/* Trang Đăng nhập đứng độc lập (hoặc dùng Main Layout tuỳ bạn) */}
        <Route
          path="/register"
          element={
            <PublicAccess>
              <Register />
            </PublicAccess>
          }
        />
        <Route
          path="/login"
          element={
            <PublicAccess>
              <Login />
            </PublicAccess>
          }
        />
        <Route path="/profile" element={<Profile />} />
        <Route path="/patient-appointments" element={<ClinicalAccess roles={['Bệnh nhân']}><PatientAppointments /></ClinicalAccess>} />
        <Route path="/patient-history" element={<ClinicalAccess roles={['Bệnh nhân']}><Suspense fallback={<p role="status" className="p-6 text-sky-700">Đang tải hồ sơ sức khỏe...</p>}><PatientMedicalHistory /></Suspense></ClinicalAccess>} />

        {/* Các trang Nghiệp vụ Nội bộ (Sử dụng DashboardLayout bên trong component của chúng) */}
        <Route path="/nurse" element={<ClinicalAccess roles={['Y tá']}><NurseExam /></ClinicalAccess>} />
        <Route path="/doctor" element={<ClinicalAccess roles={['Bác sĩ']}><Suspense fallback={<p role="status" className="p-6 text-sky-600">Đang tải phòng khám Bác sĩ...</p>}><DoctorExam /></Suspense></ClinicalAccess>} />
        <Route path="/staff" element={<ClinicalAccess roles={['Nhân viên']}><StaffWorkspace /></ClinicalAccess>} />
        <Route path="/admin/users" element={<ClinicalAccess roles={['Admin']}><AdminUsers /></ClinicalAccess>} />
        <Route path="/owner/clinic" element={<ClinicalAccess roles={['Chủ phòng khám']}><Suspense fallback={<p role="status" className="p-6 text-sky-700">Đang tải quản lý phòng khám...</p>}><ClinicManagement /></Suspense></ClinicalAccess>} />
      </Routes></Suspense>
    </Router>
  );
}
