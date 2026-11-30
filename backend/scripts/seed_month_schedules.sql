-- Dữ liệu kiểm thử tháng 12/2026, chỉ thêm ca còn thiếu; không sửa schema hay lịch cũ.
-- ID xác định LLV2612DD000N (13 ký tự) dành riêng script seed thủ công này.
-- Tối đa 124 ca; bỏ ca trùng giờ bác sĩ đang hoạt động, chạy lại không chèn trùng ID.
WITH clinic AS (
  SELECT IdPhongKham, ChuPhongKham FROM PHONGKHAM ORDER BY IdPhongKham LIMIT 1
), doctors AS (
  SELECT IdTaiKhoan, ROW_NUMBER() OVER (ORDER BY IdTaiKhoan) AS position
  FROM TAIKHOAN WHERE VaiTro='Bác sĩ' AND TrangThai='Hoạt động'
), doctor_count AS (
  SELECT COUNT(*) AS total FROM doctors
), services AS (
  SELECT d.TenDichVu, ROW_NUMBER() OVER (ORDER BY d.IdDichVu) AS position
  FROM DICHVU d JOIN clinic p ON p.IdPhongKham=d.IdPhongKham
  WHERE d.TrangThai IN ('Hiển thị','Hoạt động')
), service_count AS (
  SELECT COUNT(*) AS total FROM services
), slots (slot_number, starts_at, ends_at) AS (
  VALUES (1,TIME '08:00',TIME '08:30'),(2,TIME '09:30',TIME '10:00'),
         (3,TIME '14:00',TIME '14:30'),(4,TIME '16:00',TIME '16:30')
), candidates AS (
  SELECT 'LLV2612'||TO_CHAR(DATE '2026-12-01'+day_number,'DD')||LPAD(slot_number::text,4,'0') AS id,
    doctor.IdTaiKhoan AS doctor_id, p.IdPhongKham AS clinic_id, p.ChuPhongKham AS updated_by,
    DATE '2026-12-01'+day_number AS work_day, starts_at, ends_at,
    COALESCE(service.TenDichVu,'Khám tổng quát') AS note
  FROM generate_series(0,30) AS days(day_number)
  CROSS JOIN slots CROSS JOIN clinic p CROSS JOIN doctor_count dc CROSS JOIN service_count sc
  JOIN doctors doctor ON doctor.position=(day_number*4+slot_number-1)%NULLIF(dc.total,0)+1
  LEFT JOIN services service ON service.position=(day_number*4+slot_number-1)%NULLIF(sc.total,0)+1
)
INSERT INTO LICHLAMVIEC (IdLichLamViec,IdBacSi,IdPhongKham,NgayLamViec,GioBatDau,GioKetThuc,TrangThai,GhiChu,NguoiCapNhat,ThoiDiemCapNhat)
SELECT id,doctor_id,clinic_id,work_day,starts_at,ends_at,'Hoạt động',note,updated_by,
  NOW() AT TIME ZONE 'Asia/Ho_Chi_Minh'
FROM candidates candidate
WHERE NOT EXISTS (
  SELECT 1 FROM LICHLAMVIEC existing
  WHERE existing.IdBacSi=candidate.doctor_id AND existing.NgayLamViec=candidate.work_day
    AND existing.TrangThai='Hoạt động'
    AND existing.GioBatDau<candidate.ends_at AND existing.GioKetThuc>candidate.starts_at
)
ON CONFLICT (IdLichLamViec) DO NOTHING;
