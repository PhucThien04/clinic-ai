const bookingTimestamp=require('../utils/bookingTimestamp');
const pool=require('../config/db');
const {getClinicalQueue}=require('./examinationService');
const {fail}=require('../utils/managementUtils');
const today="(CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Ho_Chi_Minh')::date";
const now="(CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Ho_Chi_Minh')";
const metric=(label,value)=>({label,value});
exports.getOverview=async user=>{
  const role=user.VaiTro;
  if(['Bác sĩ','Y tá'].includes(role)){
    const doctor=role==='Bác sĩ';
    const rows=await getClinicalQueue({all:true,idBacSi:doctor?user.IdTaiKhoan:null});
    const day=(await pool.query(`SELECT TO_CHAR(${today},'YYYY-MM-DD') AS "Day"`)).rows[0].Day;
    const current=rows.filter(row=>row.NgayLamViec===day);
    const completed=current.filter(row=>row.TrangThaiLich==='Hoàn thành');
    const waiting=current.filter(row=>row.TrangThaiLich!=='Hoàn thành'&&!row.DaDoSinhHieu);
    const ready=current.filter(row=>row.TrangThaiLich!=='Hoàn thành'&&row.DaDoSinhHieu);
    return {metrics:[metric('Tổng lượt hôm nay',current.length),metric('Chờ đo sinh hiệu',waiting.length),metric(doctor?'Chờ khám':'Đang khám',ready.length),metric('Hoàn thành',completed.length),...(doctor?[metric('Đã khám trong lịch sử',rows.filter(row=>row.TrangThaiLich==='Hoàn thành').length)]:[])],
      listTitle:doctor?'Các ca chờ khám tiếp theo':'Bệnh nhân chờ đo sinh hiệu',shortcut:doctor?'/doctor':'/nurse',
      items:(doctor?ready:waiting).sort((a,b)=>a.GioBatDau.localeCompare(b.GioBatDau)).slice(0,8).map(row=>({id:row.IdChiTietLD,title:row.TenBenhNhan||row.IdHoSoBenhNhan,subtitle:`${row.NgayLamViec} · ${row.GioBatDau.slice(0,5)} · BS. ${row.TenBacSi}`,link:`/${doctor?'doctor':'nurse'}?appointmentId=${encodeURIComponent(row.IdChiTietLD.trim())}&profileId=${encodeURIComponent(row.IdHoSoBenhNhan.trim())}`}))};
  }
  if(role==='Admin'){
    const rows=(await pool.query('SELECT VaiTro AS "Role",TrangThai AS "Status",COUNT(*)::int AS "Count" FROM TAIKHOAN GROUP BY VaiTro,TrangThai')).rows;
    const count=predicate=>rows.filter(predicate).reduce((sum,row)=>sum+row.Count,0);
    const recent=(await pool.query('SELECT IdTaiKhoan AS "Id",HoTen AS "Name",VaiTro AS "Role" FROM TAIKHOAN ORDER BY ThoiDiemCapNhat DESC NULLS LAST,IdTaiKhoan DESC LIMIT 8')).rows;
    return {metrics:[metric('Tổng tài khoản',count(()=>true)),metric('Hoạt động',count(row=>row.Status==='Hoạt động')),metric('Đã khóa',count(row=>row.Status==='Khóa')),...Array.from(new Set(rows.map(row=>row.Role))).map(role=>metric(role,count(row=>row.Role===role)))],listTitle:'Tài khoản cập nhật gần đây',shortcut:'/admin/users',items:recent.map(row=>({id:row.Id,title:row.Name,subtitle:row.Role,link:`/admin/users?userId=${encodeURIComponent(row.Id.trim())}`}))};
  }
  if(role==='Nhân viên'){
    const counts=(await pool.query(`SELECT (COUNT(*) FILTER(WHERE d.TrangThai='Đã đặt'))::int AS "Pending",(COUNT(*) FILTER(WHERE d.TrangThai='Đã xác nhận' AND l.NgayLamViec=${today}))::int AS "Confirmed" FROM CHITIETLICHDAT c JOIN LICHDAT d ON d.IdLichDat=c.IdLichDat JOIN LICHLAMVIEC l ON l.IdLichLamViec=c.IdLichLamViec`)).rows[0];
    const shifts=(await pool.query(`SELECT (COUNT(*) FILTER(WHERE NgayLamViec=${today}))::int AS "Today",(COUNT(*) FILTER(WHERE TrangThai='Hoạt động' AND NgayLamViec+GioKetThuc>=${now}))::int AS "Active" FROM LICHLAMVIEC`)).rows[0];
    const rows=(await pool.query(`SELECT c.IdChiTietLD AS "Id",CASE WHEN h.LoaiThongTin=0 THEN tk.HoTen ELSE nt.HoTen END AS "Name",TO_CHAR(l.NgayLamViec,'DD/MM/YYYY')||' · '||TO_CHAR(l.GioBatDau,'HH24:MI') AS "Time" FROM CHITIETLICHDAT c JOIN LICHDAT d ON d.IdLichDat=c.IdLichDat JOIN LICHLAMVIEC l ON l.IdLichLamViec=c.IdLichLamViec JOIN HOSOBENHNHAN h ON h.IdHoSoBenhNhan=c.IdHoSoBenhNhan JOIN TAIKHOAN tk ON tk.IdTaiKhoan=h.IdTaiKhoan LEFT JOIN THONGTINNGUOITHAN nt ON nt.IdHoSoBenhNhan=h.IdHoSoBenhNhan WHERE d.TrangThai='Đã đặt' ORDER BY ${bookingTimestamp} DESC NULLS LAST,c.IdChiTietLD DESC LIMIT 8`)).rows;
    const pendingShifts=(await require('./shiftChangeService').list()).filter(row=>row.YeuCauDoiLich?.status==='pending');
    return {metrics:[metric('Lịch chờ xác nhận',counts.Pending),metric('Đã xác nhận hôm nay',counts.Confirmed),metric('Ca làm việc hôm nay',shifts.Today),metric('Ca đang hoạt động',shifts.Active),metric('Yêu cầu đổi lịch chờ duyệt',pendingShifts.length)],listTitle:'Yêu cầu đổi lịch và lịch hẹn chờ duyệt',shortcut:'/staff',items:[...pendingShifts.slice(0,8).map(row=>({id:row.IdLichLamViec,title:`BS. ${row.TenBacSi}`,subtitle:`${row.NgayLamViec} · ${row.GioBatDau.slice(0,5)} · ${row.YeuCauDoiLich.action==='suspend'?'Tạm ngưng':'Đổi giờ'}`,link:`/staff?tab=shift-requests&scheduleId=${encodeURIComponent(row.IdLichLamViec.trim())}`})),...rows.map(row=>({id:row.Id,title:row.Name,subtitle:row.Time,link:`/staff?tab=appointments&appointmentId=${encodeURIComponent(row.Id.trim())}`}))]};
  }
  if(role!=='Chủ phòng khám')fail(403,'Bạn không có quyền xem tổng quan nội bộ.');
  const visits=(await pool.query(`SELECT COUNT(*)::int AS "Total",(COUNT(*) FILTER(WHERE d.TrangThai='Hoàn thành'))::int AS "Completed",(COUNT(*) FILTER(WHERE d.TrangThai='Đã hủy'))::int AS "Cancelled" FROM CHITIETLICHDAT c JOIN LICHDAT d ON d.IdLichDat=c.IdLichDat JOIN LICHLAMVIEC l ON l.IdLichLamViec=c.IdLichLamViec WHERE l.NgayLamViec BETWEEN ${today}-29 AND ${today}`)).rows[0];
  const counts=(await pool.query(`SELECT (SELECT COUNT(*)::int FROM TAIKHOAN WHERE TrangThai='Hoạt động' AND VaiTro IN ('Bác sĩ','Y tá','Nhân viên','Admin','Chủ phòng khám')) AS "Staff",(SELECT COUNT(*)::int FROM DICHVU WHERE TrangThai='Hiển thị') AS "Services",(SELECT COUNT(*)::int FROM SUKIEN WHERE TrangThai='Hiển thị' AND (ThoiGianBatDau IS NULL OR ThoiGianBatDau<=${now}) AND (ThoiGianKetThuc IS NULL OR ThoiGianKetThuc>=${now})) AS "Events"`)).rows[0];
  const rate=count=>`${visits.Total?(100*count/visits.Total).toFixed(1):'0'}%`;
  return {metrics:[metric('Hoàn thành 30 ngày',visits.Completed),metric('Bác sĩ & nhân sự hoạt động',counts.Staff),metric('Dịch vụ đang hiển thị',counts.Services),metric('Sự kiện đang mở',counts.Events),metric('Tỷ lệ hoàn thành 30 ngày',rate(visits.Completed)),metric('Tỷ lệ hủy 30 ngày',rate(visits.Cancelled))],listTitle:'Vận hành phòng khám',shortcut:'/owner/clinic',items:[]};
};
