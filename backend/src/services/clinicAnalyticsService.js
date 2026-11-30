const pool = require('../config/db');
const {fail} = require('../utils/managementUtils');
exports.getAnalytics = async (range = '7d') => {
  if (!['7d', 'month'].includes(range)) fail(400, 'Khoảng báo cáo phải là 7d hoặc month.');
  const days = range === 'month' ? 30 : 7;
  const result = await pool.query(`WITH bounds AS (
    SELECT (CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Ho_Chi_Minh')::date AS last_day,
      (CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Ho_Chi_Minh')::date-($1::int-1) AS first_day
  ), shifts AS (
    SELECT l.* FROM LICHLAMVIEC l,bounds b WHERE l.NgayLamViec BETWEEN b.first_day AND b.last_day
  ), visits AS (
    SELECT c.IdChiTietLD,c.LiDoKham,d.TrangThai,l.NgayLamViec,l.GioBatDau,l.IdBacSi,h.ChuanDoan
    FROM CHITIETLICHDAT c JOIN LICHDAT d ON d.IdLichDat=c.IdLichDat
    JOIN shifts l ON l.IdLichLamViec=c.IdLichLamViec JOIN HOSOBENHNHAN h ON h.IdHoSoBenhNhan=c.IdHoSoBenhNhan
  ), daily AS (
    SELECT TO_CHAR(day,'YYYY-MM-DD') AS "date",COUNT(v.IdChiTietLD)::int AS "total",
      COUNT(v.IdChiTietLD) FILTER(WHERE v.TrangThai='Hoàn thành')::int AS "completed",
      COUNT(v.IdChiTietLD) FILTER(WHERE v.TrangThai='Đã hủy')::int AS "cancelled"
    FROM bounds b CROSS JOIN LATERAL generate_series(b.first_day,b.last_day,INTERVAL '1 day') day
    LEFT JOIN visits v ON v.NgayLamViec=day::date GROUP BY day ORDER BY day
  ), reasons AS (
    SELECT COALESCE(NULLIF(BTRIM(LiDoKham),''),'Chưa ghi lý do') AS "reason",COUNT(*)::int AS "count"
    FROM visits GROUP BY 1 ORDER BY 2 DESC,1 LIMIT 5
  ), popular AS (
    SELECT s.TenDichVu AS "name",COUNT(v.IdChiTietLD)::int AS "count" FROM DICHVU s JOIN visits v
    ON LOWER(v.LiDoKham)=LOWER('Đăng ký dịch vụ: '||s.TenDichVu) GROUP BY s.IdDichVu,s.TenDichVu ORDER BY 2 DESC,1 LIMIT 5
  ), hours AS (
    SELECT TO_CHAR(GioBatDau,'HH24:00') AS "hour",COUNT(*)::int AS "count" FROM visits GROUP BY 1 ORDER BY 1
  ), doctors AS (
    SELECT t.HoTen AS "name",t.IdTaiKhoan AS "id",COUNT(DISTINCT l.IdLichLamViec)::int AS "shifts",
      COUNT(c.IdChiTietLD)::int AS "total",COUNT(c.IdChiTietLD) FILTER(WHERE d.TrangThai='Hoàn thành')::int AS "completed"
    FROM TAIKHOAN t LEFT JOIN shifts l ON l.IdBacSi=t.IdTaiKhoan
    LEFT JOIN CHITIETLICHDAT c ON c.IdLichLamViec=l.IdLichLamViec LEFT JOIN LICHDAT d ON d.IdLichDat=c.IdLichDat
    WHERE t.VaiTro='Bác sĩ' GROUP BY t.IdTaiKhoan,t.HoTen ORDER BY "completed" DESC,t.HoTen
  ) SELECT COUNT(*)::int AS "total",COUNT(*) FILTER(WHERE TrangThai='Hoàn thành')::int AS "completed",
    COUNT(*) FILTER(WHERE TrangThai='Đã hủy')::int AS "cancelled",
    (SELECT COUNT(*)::int FROM shifts) AS "shifts",
    (SELECT COUNT(*)::int FROM TAIKHOAN WHERE VaiTro='Bác sĩ' AND TrangThai='Hoạt động') AS "activeDoctors",
    COALESCE((SELECT json_agg(daily) FROM daily),'[]') AS "daily",
    COALESCE((SELECT json_agg(reasons) FROM reasons),'[]') AS "topReasons",
    COALESCE((SELECT json_agg(popular) FROM popular),'[]') AS "topServices",
    COALESCE((SELECT json_agg(hours) FROM hours),'[]') AS "peakHours",
    COALESCE((SELECT json_agg(doctors) FROM doctors),'[]') AS "doctors" FROM visits`, [days]);
  const row = result.rows[0];
  return {...row, range, days, completionRate: row.total ? Math.round(row.completed / row.total * 1000) / 10 : 0,
    cancellationRate: row.total ? Math.round(row.cancelled / row.total * 1000) / 10 : 0};
};
