const {notificationLink,visitNotificationLink}=require('../utils/notificationLinks');
const pool = require('../config/db');
const { fail } = require('../utils/managementUtils');
const {getCancellationReminders}=require('./cancellationReminderService');
const today = "(CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Ho_Chi_Minh')::date";
const vitals = ['NhietDo','HuyetApTamThu','HuyetApTamTruong','NhipTim','NhipTho','CanNang','ChieuCao'];
const iso=expression=>`TO_CHAR(${expression},'YYYY-MM-DD"T"HH24:MI:SS.US')||'+07:00'`;
const visitQuery = timestamp => `SELECT c.IdChiTietLD AS "Id",h.IdHoSoBenhNhan AS "ProfileId", d.TrangThai AS "Status",
  TO_CHAR(l.NgayLamViec,'YYYY-MM-DD') AS "Day", TO_CHAR(l.GioBatDau,'HH24:MI') AS "Time",
  ${iso(timestamp)} AS "Timestamp",
  CASE WHEN h.LoaiThongTin=0 THEN tk.HoTen ELSE nt.HoTen END AS "Name", bs.HoTen AS "Doctor",
  (${vitals.map(field=>`h.${field} IS NOT NULL`).join(' OR ')}) AS "HasVitals",
  NULLIF(BTRIM(h.KetLuan),'') IS NOT NULL AS "HasConclusion",
  EXISTS(SELECT 1 FROM TIENSUBENH ts JOIN HOSOBENHNHAN ph ON ph.IdHoSoBenhNhan=ts.IdHoSoBenhNhan
    LEFT JOIN THONGTINNGUOITHAN pn ON pn.IdHoSoBenhNhan=ph.IdHoSoBenhNhan
    WHERE ph.IdTaiKhoan=h.IdTaiKhoan AND ph.LoaiThongTin=h.LoaiThongTin
      AND (h.LoaiThongTin=0 OR (pn.HoTen=nt.HoTen AND pn.MoiQuanHe=nt.MoiQuanHe))) AS "HasHistory"
  FROM CHITIETLICHDAT c JOIN LICHDAT d ON d.IdLichDat=c.IdLichDat
  JOIN LICHLAMVIEC l ON l.IdLichLamViec=c.IdLichLamViec
  JOIN HOSOBENHNHAN h ON h.IdHoSoBenhNhan=c.IdHoSoBenhNhan
  JOIN TAIKHOAN tk ON tk.IdTaiKhoan=h.IdTaiKhoan JOIN TAIKHOAN bs ON bs.IdTaiKhoan=l.IdBacSi
  LEFT JOIN THONGTINNGUOITHAN nt ON nt.IdHoSoBenhNhan=h.IdHoSoBenhNhan`;

exports.getNotifications = async user => {
  const notifications=[];
  const add=(id,title,message,type,category,link,timestamp=null)=>notifications.push({id,title,message,type,category,link,timestamp});
  const role=user.VaiTro;
  if(['Bệnh nhân','Nhân viên','Y tá','Bác sĩ'].includes(role)){
    let condition,params=[];
    if(role==='Bệnh nhân'){
      condition="d.IdTaiKhoan=$1 AND d.TrangThai IN ('Đã đặt','Đã xác nhận','Đang khám','Hoàn thành','Đã hủy') AND (d.TrangThai<>'Hoàn thành' OR NULLIF(BTRIM(h.KetLuan),'') IS NOT NULL)";params=[user.IdTaiKhoan];
    }else if(role==='Nhân viên')condition="d.TrangThai IN ('Đã đặt','Đã xác nhận','Đã hủy')";
    else if(role==='Y tá')condition=`l.NgayLamViec=${today} AND d.TrangThai='Đã xác nhận' AND NOT (${vitals.map(field=>`h.${field} IS NOT NULL`).join(' OR ')} )`;
    else {condition=`l.IdBacSi=$1 AND l.NgayLamViec=${today} AND d.TrangThai IN ('Đã xác nhận','Đang khám')`;params=[user.IdTaiKhoan];}
    const rows=(await pool.query(`${visitQuery(role==='Nhân viên'?"GREATEST(d.ThoiDiemCapNhat,NULLIF(to_jsonb(c)->>'thoidiemcapnhat','')::timestamp)":"GREATEST(d.ThoiDiemCapNhat,l.ThoiDiemCapNhat,h.ThoiDiemCapNhat)")} WHERE ${condition}
      ORDER BY "Timestamp" DESC,l.NgayLamViec,l.GioBatDau,c.IdChiTietLD LIMIT ${['Bệnh nhân','Nhân viên'].includes(role)?15:20}`,params)).rows;
    const currentDay=(await pool.query(`SELECT TO_CHAR(${today},'YYYY-MM-DD') AS "Today",TO_CHAR(${today}+1,'YYYY-MM-DD') AS "Tomorrow"`)).rows[0];
    for(const row of rows){
      const reminder=role==='Bệnh nhân'&&row.Status==='Đã xác nhận'&&[currentDay.Today,currentDay.Tomorrow].includes(row.Day);
      const warning=row.Status==='Đã đặt'||role==='Y tá'&&!row.HasVitals||role==='Bác sĩ'&&(row.HasVitals||row.HasHistory)||reminder;
      const link=visitNotificationLink(role,row);
      const title=role==='Nhân viên'&&row.Status==='Đã hủy'?`Đã hủy lịch hẹn · ${row.Name||'Bệnh nhân'}`:role==='Nhân viên'&&row.Status==='Đã xác nhận'?`Đã xác nhận lịch hẹn · ${row.Name||'Bệnh nhân'}`:role==='Bệnh nhân'&&row.Status==='Đã đặt'?'Đặt lịch thành công · Chờ xác nhận':reminder?'Nhắc lịch khám '+(row.Day===currentDay.Today?'hôm nay':'ngày mai'):role==='Bác sĩ'&&row.HasVitals?'Bệnh nhân đã đo sinh hiệu':row.Status==='Đã đặt'?'Lịch hẹn chờ xác nhận':role==='Y tá'&&!row.HasVitals?'Bệnh nhân chờ đo sinh hiệu':`Lịch hẹn: ${row.Status}`;
      add(role==='Nhân viên'?`staff-${row.Status==='Đã hủy'?'cancelled':row.Status==='Đã xác nhận'?'confirmed':'pending'}-${row.Id.trim()}`:role==='Y tá'?`nurse-vitals-${row.Id.trim()}`:role==='Bác sĩ'?`doctor-${row.HasVitals?'ready':'waiting'}-${row.Id.trim()}`:`patient-status-${row.Id.trim()}-${row.Status}`,title,
        `${row.Name||'Bệnh nhân'} · ${row.Day.split('-').reverse().join('/')} ${row.Time} · BS. ${row.Doctor}${role==='Bác sĩ'&&row.HasHistory?' · Có tiền sử bệnh cần lưu ý.':''}`,
        warning?'warning':row.Status==='Hoàn thành'?'success':'info','appointment',link,row.Timestamp);
    }
  }else if(!['Admin','Chủ phòng khám'].includes(role))fail(403,'Bạn không có quyền thực hiện chức năng này.');
  if(role==='Bệnh nhân'){
    notifications.push(...await getCancellationReminders(user.IdTaiKhoan));
    const reminders=(await pool.query(`SELECT DISTINCT ON (h.LoaiThongTin,COALESCE(nt.HoTen,''),COALESCE(nt.MoiQuanHe,''))
      c.IdChiTietLD AS "Id",h.IdHoSoBenhNhan AS "ProfileId",c.LiDoKham AS "Reason",l.IdBacSi AS "DoctorId",bs.HoTen AS "Doctor",h.LoaiThongTin AS "Kind",
      ${iso('GREATEST(d.ThoiDiemCapNhat,h.ThoiDiemCapNhat)')} AS "Timestamp",
      CASE WHEN h.LoaiThongTin=0 THEN tk.HoTen ELSE nt.HoTen END AS "Name",
      (l.NgayLamViec<=${today}-170) AS "Periodic"
      FROM CHITIETLICHDAT c JOIN LICHDAT d ON d.IdLichDat=c.IdLichDat
      JOIN LICHLAMVIEC l ON l.IdLichLamViec=c.IdLichLamViec JOIN HOSOBENHNHAN h ON h.IdHoSoBenhNhan=c.IdHoSoBenhNhan
      JOIN TAIKHOAN tk ON tk.IdTaiKhoan=h.IdTaiKhoan JOIN TAIKHOAN bs ON bs.IdTaiKhoan=l.IdBacSi
      LEFT JOIN THONGTINNGUOITHAN nt ON nt.IdHoSoBenhNhan=h.IdHoSoBenhNhan
      WHERE h.IdTaiKhoan=$1 AND d.IdTaiKhoan=$1 AND d.TrangThai='Hoàn thành' AND l.NgayLamViec<=${today}
      AND (l.NgayLamViec<=${today}-170 OR CONCAT_WS(' ',h.KetLuan,h.ChuanDoan) ~* '(tái khám|khám lại|cắt chỉ|siết mắc cài|kiểm tra định kỳ|sau 6 tháng|theo dõi|tai kham|kham lai|cat chi|siet mac cai|kiem tra dinh ky|sau 6 thang|theo doi)')
      AND NOT EXISTS(SELECT 1 FROM CHITIETLICHDAT nc JOIN LICHDAT nd ON nd.IdLichDat=nc.IdLichDat
        JOIN LICHLAMVIEC nl ON nl.IdLichLamViec=nc.IdLichLamViec JOIN HOSOBENHNHAN nh ON nh.IdHoSoBenhNhan=nc.IdHoSoBenhNhan
        LEFT JOIN THONGTINNGUOITHAN nn ON nn.IdHoSoBenhNhan=nh.IdHoSoBenhNhan
        WHERE nh.IdTaiKhoan=h.IdTaiKhoan AND nh.LoaiThongTin=h.LoaiThongTin AND nd.TrangThai IN ('Đã đặt','Đã xác nhận','Đang khám','Hoàn thành')
        AND (h.LoaiThongTin=0 OR (nn.HoTen=nt.HoTen AND nn.MoiQuanHe=nt.MoiQuanHe))
        AND (nl.NgayLamViec,nl.GioBatDau)>(l.NgayLamViec,l.GioBatDau))
      ORDER BY h.LoaiThongTin,COALESCE(nt.HoTen,''),COALESCE(nt.MoiQuanHe,''),l.NgayLamViec DESC,c.IdChiTietLD LIMIT 5`,[user.IdTaiKhoan])).rows;
    for(const row of reminders){
      const reason=row.Periodic?'Tái khám nha khoa định kỳ':'Liên hệ xác nhận lịch tái khám / cắt chỉ theo kết luận';
      add(`recall:${row.Id}`,'Nhắc lịch tái khám định kỳ',`${row.Name||'Bệnh nhân'} · ${row.Reason||reason} · Bác sĩ ${row.Doctor}.`,
        'warning','reexam',`/patient-appointments?profileId=${encodeURIComponent(row.ProfileId.trim())}&doctorId=${encodeURIComponent(row.DoctorId.trim())}&reason=${encodeURIComponent(reason)}`,row.Timestamp);
    }
  }
  if(role==='Admin'){
    const rows=(await pool.query(`SELECT IdTaiKhoan AS "Id",HoTen AS "Name",VaiTro AS "Role",TrangThai AS "Status",${iso('ThoiDiemCapNhat')} AS "Timestamp"
      FROM TAIKHOAN ORDER BY ThoiDiemCapNhat DESC,IdTaiKhoan DESC LIMIT 8`)).rows;
    for(const row of rows)add(`account:${row.Id}`,'Tài khoản cập nhật gần đây',`${row.Name} · ${row.Role}`,'info','account',notificationLink('/admin/users',{userId:row.Id}),row.Timestamp);
    const locked=(await pool.query(`SELECT (COUNT(*) FILTER (WHERE TrangThai='Khóa'))::int AS "Count",${iso('MAX(ThoiDiemCapNhat)')} AS "Timestamp" FROM TAIKHOAN`)).rows[0];
    if(locked.Count)add(`locked:${locked.Count}`,'Tài khoản đang khóa',`Có ${locked.Count} tài khoản đang ở trạng thái Khóa.`,'warning','account',notificationLink('/admin/users',{status:'Khóa'}),locked.Timestamp);
  }
  if(role==='Chủ phòng khám'){
    const counts=(await pool.query(`SELECT d.TrangThai AS "Status",COUNT(*)::int AS "Count",${iso('MAX(GREATEST(d.ThoiDiemCapNhat,l.ThoiDiemCapNhat))')} AS "Timestamp" FROM CHITIETLICHDAT c
      JOIN LICHDAT d ON d.IdLichDat=c.IdLichDat JOIN LICHLAMVIEC l ON l.IdLichLamViec=c.IdLichLamViec
      WHERE l.NgayLamViec=${today} GROUP BY d.TrangThai`)).rows;
    const day=(await pool.query(`SELECT TO_CHAR(${today},'YYYY-MM-DD') AS "Day"`)).rows[0].Day;
    const summary=['Đã đặt','Đã xác nhận','Đang khám','Hoàn thành'].map(state=>`${state}: ${counts.find(row=>row.Status===state)?.Count||0}`).join(' · ');
    const latest=counts.map(row=>row.Timestamp).filter(Boolean).sort().at(-1)||null;
    add(`summary:${day}:${summary}`,'Hoạt động phòng khám hôm nay',summary,'info','summary','/owner/clinic?tab=analytics',latest);
    const services=(await pool.query(`SELECT IdDichVu AS "Id",TenDichVu AS "Name",TrangThai AS "Status",${iso('ThoiDiemCapNhat')} AS "Timestamp" FROM DICHVU ORDER BY ThoiDiemCapNhat DESC,IdDichVu DESC LIMIT 5`)).rows;
    for(const row of services)add(`service:${row.Id}:${row.Status}`,'Danh mục dịch vụ',`${row.Name} · ${row.Status}`,'info','service',notificationLink('/owner/clinic',{tab:'services',serviceId:row.Id}),row.Timestamp);
  }
  if(['Bệnh nhân','Chủ phòng khám'].includes(role)){
    const events=(await pool.query(`SELECT IdSuKien AS "Id",TieuDe AS "Title",${iso('ThoiDiemCapNhat')} AS "Timestamp"
      FROM SUKIEN WHERE TrangThai='Hiển thị' ORDER BY ThoiDiemCapNhat DESC,IdSuKien DESC LIMIT 5`)).rows;
    for(const row of events)add(`event:${row.Id}`,row.Title,'Xem thông tin sự kiện và ưu đãi của phòng khám.','info','event',role==='Chủ phòng khám'?notificationLink('/owner/clinic',{tab:'events',eventId:row.Id}):notificationLink('/su-kien',{eventId:row.Id}),row.Timestamp);
  }
  if(['Nhân viên','Bác sĩ'].includes(role)){
    const rows=await require('./shiftChangeService').list(role==='Bác sĩ'?user:null);
    for(const row of rows){const request=row.YeuCauDoiLich;if(!request)continue;
      if(role==='Nhân viên'&&request.status==='pending')add(`shift:${row.IdLichLamViec}:${request.revision}:pending`,`Yêu cầu đổi lịch · BS. ${row.TenBacSi}`,`${row.NgayLamViec} ${row.GioBatDau.slice(0,5)} · ${request.reason}`,'warning','shift-request',notificationLink('/staff',{tab:'shift-requests',scheduleId:row.IdLichLamViec}),row.Timestamp);
      if(role==='Bác sĩ'&&request.doctorId===user.IdTaiKhoan.trim()&&request.status!=='pending')add(`shift:${row.IdLichLamViec}:${request.revision}:${request.status}`,request.status==='cancelled'?'Đã hủy yêu cầu đổi lịch':`Yêu cầu đổi lịch: ${request.status==='approved'?'Đã duyệt':'Từ chối'}`,request.staffNote||request.reason,'info','shift-request',notificationLink('/doctor/schedules',{scheduleId:row.IdLichLamViec}),row.Timestamp);
    }
  }
  return notifications.sort((a,b)=>(Date.parse(b.timestamp||'')||0)-(Date.parse(a.timestamp||'')||0)).slice(0,20);
};
