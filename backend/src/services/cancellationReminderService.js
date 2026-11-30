const {notificationLink}=require('../utils/notificationLinks');
const pool=require('../config/db');

function buildCancellationReminder(row){
  const remaining=Number(row.RemainingMs);
  if(!Number.isFinite(remaining)||remaining<=0||remaining>12*60*60*1000)return null;
  const expired=remaining<6*60*60*1000;
  return {id:`cancel-cutoff:${row.Id}:${expired?'expired':'upcoming'}:${row.Timestamp}`,
    title:expired?'Lịch hẹn đã quá hạn tự hủy/đổi':'Sắp hết hạn hủy/đổi lịch khám',
    message:`${row.Name||'Bệnh nhân'} · ${row.Day} ${row.Time}. ${expired?'Không thể hủy/đổi trực tuyến lúc này. Vui lòng liên hệ phòng khám để được hỗ trợ.':'Chỉ được hủy/đổi trước giờ khám ít nhất 6 tiếng. Vui lòng kiểm tra lịch và liên hệ phòng khám nếu cần hỗ trợ.'}`,
    type:'warning',category:'appointment',priority:4,
    link:notificationLink('/patient-appointments',{profileId:row.ProfileId,appointmentId:row.Id}),timestamp:row.Timestamp};
}

async function getCancellationReminders(accountId){
  const start='(l.NgayLamViec+l.GioBatDau)';
  const now="(CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Ho_Chi_Minh')";
  const rows=(await pool.query(`SELECT c.IdChiTietLD AS "Id",h.IdHoSoBenhNhan AS "ProfileId",
    CASE WHEN h.LoaiThongTin=0 THEN tk.HoTen ELSE nt.HoTen END AS "Name",
    TO_CHAR(l.NgayLamViec,'DD/MM/YYYY') AS "Day",TO_CHAR(l.GioBatDau,'HH24:MI') AS "Time",
    EXTRACT(EPOCH FROM (${start}-${now}))*1000 AS "RemainingMs",
    TO_CHAR(${start}-CASE WHEN ${start}>=${now}+INTERVAL '6 hours' THEN INTERVAL '12 hours' ELSE INTERVAL '6 hours' END,
      'YYYY-MM-DD"T"HH24:MI:SS.US')||'+07:00' AS "Timestamp"
    FROM CHITIETLICHDAT c JOIN LICHDAT d ON d.IdLichDat=c.IdLichDat
    JOIN LICHLAMVIEC l ON l.IdLichLamViec=c.IdLichLamViec
    JOIN HOSOBENHNHAN h ON h.IdHoSoBenhNhan=c.IdHoSoBenhNhan
    JOIN TAIKHOAN tk ON tk.IdTaiKhoan=h.IdTaiKhoan
    LEFT JOIN THONGTINNGUOITHAN nt ON nt.IdHoSoBenhNhan=h.IdHoSoBenhNhan
    WHERE d.IdTaiKhoan=$1 AND h.IdTaiKhoan=$1 AND d.TrangThai IN ('Đã đặt','Chờ duyệt')
      AND ${start}>${now} AND ${start}<=${now}+INTERVAL '12 hours'
    ORDER BY ${start},c.IdChiTietLD LIMIT 20`,[accountId])).rows;
  return rows.map(buildCancellationReminder).filter(Boolean);
}
module.exports={getCancellationReminders,buildCancellationReminder};
