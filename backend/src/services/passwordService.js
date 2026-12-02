const bcrypt=require('bcrypt');
const pool=require('../config/db');
const {fail}=require('../utils/managementUtils');
exports.changePassword=async(accountId,currentPassword,newPassword)=>{
  if(typeof currentPassword!=='string'||typeof newPassword!=='string'||!currentPassword||newPassword.length<8||Buffer.byteLength(newPassword,'utf8')>72||Buffer.byteLength(currentPassword,'utf8')>72)fail(400,'Mật khẩu mới cần ít nhất 8 ký tự và không quá 72 byte.');
  if(currentPassword===newPassword)fail(400,'Mật khẩu mới phải khác mật khẩu hiện tại.');
  const account=await pool.query('SELECT MatKhau AS "PasswordHash" FROM TAIKHOAN WHERE IdTaiKhoan=$1 AND TrangThai=$2',[accountId,'Hoạt động']);
  if(!account.rows.length)fail(403,'Tài khoản không còn hoạt động.');
  if(!await bcrypt.compare(currentPassword,account.rows[0].PasswordHash))fail(400,'Mật khẩu hiện tại không đúng.');
  const hash=await bcrypt.hash(newPassword,12);
  const result=await pool.query("UPDATE TAIKHOAN SET MatKhau=$1,ThoiDiemCapNhat=NOW() AT TIME ZONE 'Asia/Ho_Chi_Minh' WHERE IdTaiKhoan=$2 AND MatKhau=$3 AND TrangThai=$4",[hash,accountId,account.rows[0].PasswordHash,'Hoạt động']);
  if(result.rowCount!==1)fail(409,'Tài khoản đã thay đổi. Vui lòng đăng nhập lại trước khi đổi mật khẩu.');
};
