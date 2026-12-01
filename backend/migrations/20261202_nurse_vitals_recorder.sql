-- Chạy thủ công một lần trên PostgreSQL; không import từ startup/request.
BEGIN;
ALTER TABLE HOSOBENHNHAN
  ADD COLUMN IF NOT EXISTS NguoiDoSinhHieu CHAR(13)
  REFERENCES TAIKHOAN(IdTaiKhoan) ON DELETE SET NULL;
COMMIT;
