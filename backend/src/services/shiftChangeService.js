const pool=require('../config/db');
const {transaction,fail,text,date,time,choice}=require('../utils/managementUtils');
const {validateScheduleStart}=require('../utils/managementTime');
const {decodeShiftChange,encodeShiftChange}=require('../utils/shiftChangeUtils');
const {randomBytes}=require('crypto');
const select=`l.IdLichLamViec AS "IdLichLamViec",l.IdBacSi AS "IdBacSi",l.IdPhongKham AS "IdPhongKham",bs.HoTen AS "TenBacSi",p.TenPhongKham AS "TenPhongKham",TO_CHAR(l.NgayLamViec,'YYYY-MM-DD') AS "NgayLamViec",TO_CHAR(l.GioBatDau,'HH24:MI:SS') AS "GioBatDau",TO_CHAR(l.GioKetThuc,'HH24:MI:SS') AS "GioKetThuc",l.TrangThai AS "TrangThai",l.GhiChu AS "GhiChu",TO_CHAR(l.ThoiDiemCapNhat,'YYYY-MM-DD"T"HH24:MI:SS.US')||'+07:00' AS "Timestamp",(SELECT COUNT(*)::int FROM CHITIETLICHDAT c JOIN LICHDAT d ON d.IdLichDat=c.IdLichDat WHERE c.IdLichLamViec=l.IdLichLamViec AND d.TrangThai IN ('Đã đặt','Đã xác nhận','Đang khám')) AS "SoLichDat"`;
const joins='FROM LICHLAMVIEC l JOIN TAIKHOAN bs ON bs.IdTaiKhoan=l.IdBacSi JOIN PHONGKHAM p ON p.IdPhongKham=l.IdPhongKham';
exports.list=async(user=null)=>{
  const rows=(await pool.query(`SELECT ${select} ${joins} ${user?"WHERE l.IdBacSi=$1 OR l.GhiChu LIKE $2":''} ORDER BY l.ThoiDiemCapNhat DESC NULLS LAST,l.NgayLamViec,l.GioBatDau`,user?[user.IdTaiKhoan,`%"${user.IdTaiKhoan.trim()}"%`]:[])).rows;
  return rows.map(row=>{const decoded=decodeShiftChange(row.GhiChu);return {...row,GhiChu:decoded.note,YeuCauDoiLich:decoded.request};}).filter(row=>!user||row.IdBacSi.trim()===user.IdTaiKhoan.trim()||row.YeuCauDoiLich?.doctorId===user.IdTaiKhoan.trim());
};
async function locked(client,id){
  if(!/^LLV[A-Za-z0-9]{10}$/.test(id))fail(400,'Mã ca làm việc không hợp lệ.');
  await client.query("SELECT pg_advisory_xact_lock(hashtext('clinic-ai:schedules'))");
  const row=(await client.query(`SELECT ${select} ${joins} WHERE l.IdLichLamViec=$1 FOR UPDATE OF l`,[id])).rows[0];
  if(!row)fail(404,'Không tìm thấy ca làm việc.');
  row.SoLichDat=(await client.query("SELECT COUNT(*)::int AS \"Count\" FROM CHITIETLICHDAT c JOIN LICHDAT d ON d.IdLichDat=c.IdLichDat WHERE c.IdLichLamViec=$1 AND d.TrangThai IN ('Đã đặt','Đã xác nhận','Đang khám')",[id])).rows[0].Count;return row;
}
async function writeRequest(client,row,user,request){
  const note=encodeShiftChange(decodeShiftChange(row.GhiChu).note,request);
  await client.query("UPDATE LICHLAMVIEC SET GhiChu=$1,NguoiCapNhat=$2,ThoiDiemCapNhat=NOW() AT TIME ZONE 'Asia/Ho_Chi_Minh' WHERE IdLichLamViec=$3",[note,user.IdTaiKhoan,row.IdLichLamViec]);
}
function proposed(body){
  const day=date(body.newDate),start=time(body.newStart),end=time(body.newEnd);
  if(start>=end)fail(400,'Giờ bắt đầu phải trước giờ kết thúc.');validateScheduleStart(day,start);return {newDate:day,newStart:start.slice(0,5),newEnd:end.slice(0,5)};
}
exports.request=(id,user,body)=>transaction(async client=>{
  const row=await locked(client,id);if(row.IdBacSi.trim()!==user.IdTaiKhoan.trim())fail(403,'Chỉ được yêu cầu đổi ca của chính bạn.');
  validateScheduleStart(row.NgayLamViec,row.GioBatDau);
  if(decodeShiftChange(row.GhiChu).request?.status==='pending')fail(409,'Ca đang có yêu cầu chờ duyệt.');
  const action=choice(body.action,['reschedule','suspend'],'Hình thức');
  const request={status:'pending',action,doctorId:user.IdTaiKhoan.trim(),revision:randomBytes(4).toString('hex'),...(action==='reschedule'?proposed(body):{}),reason:text(body.reason,'lý do',120),staffNote:'',original:{date:row.NgayLamViec,start:row.GioBatDau,end:row.GioKetThuc}};
  // Pending chỉ lưu đề xuất; trạng thái, phân công và giờ trực chỉ đổi khi duyệt.
  await writeRequest(client,row,user,request);
});
exports.cancel=(id,user)=>transaction(async client=>{
  const row=await locked(client,id);if(row.IdBacSi.trim()!==user.IdTaiKhoan.trim())fail(403,'Chỉ được hủy yêu cầu trên ca của bạn.');
  const request=decodeShiftChange(row.GhiChu).request;
  if(request?.status!=='pending')fail(409,'Yêu cầu không còn chờ duyệt.');
  await writeRequest(client,row,user,{...request,status:'cancelled',revision:randomBytes(4).toString('hex')});
});
exports.resolve=(id,user,body)=>transaction(async client=>{
  const row=await locked(client,id);const request=decodeShiftChange(row.GhiChu).request;
  if(request?.status!=='pending')fail(409,'Yêu cầu không còn chờ duyệt.');
  const decision=choice(body.decision,['approve','reject'],'Quyết định');
  request.staffNote=text(body.staffNote,'ghi chú duyệt',100,false)||'';request.status=decision==='approve'?'approved':'rejected';
  if(decision==='approve'){
    validateScheduleStart(row.NgayLamViec,row.GioBatDau);
    const mode=choice(body.mode||request.action,['reschedule','suspend','reassign'],'Phương án');
    if(mode!=='reassign'&&row.SoLichDat>0)fail(409,'Ca đã có bệnh nhân đặt; cần phân công bác sĩ thay thế.');
    let day=row.NgayLamViec,start=row.GioBatDau,end=row.GioKetThuc,doctor=row.IdBacSi,state=row.TrangThai;
    if(mode==='reschedule'){const next=proposed({newDate:body.NgayLamViec||request.newDate,newStart:body.GioBatDau||request.newStart,newEnd:body.GioKetThuc||request.newEnd});day=next.newDate;start=next.newStart;end=next.newEnd;}
    if(mode==='suspend')state='Tạm ngưng';
    if(mode==='reassign'){
      doctor=text(body.IdBacSi,'bác sĩ thay thế',13);if(doctor===row.IdBacSi.trim())fail(400,'Vui lòng chọn bác sĩ khác.');
      if(!(await client.query("SELECT 1 FROM TAIKHOAN WHERE IdTaiKhoan=$1 AND VaiTro='Bác sĩ' AND TrangThai='Hoạt động' FOR SHARE",[doctor])).rows.length)fail(400,'Bác sĩ thay thế không hoạt động.');
    }
    if(mode!=='suspend'&&(await client.query("SELECT 1 FROM LICHLAMVIEC WHERE IdBacSi=$1 AND NgayLamViec=$2 AND GioBatDau<$4::time AND GioKetThuc>$3::time AND TrangThai='Hoạt động' AND IdLichLamViec<>$5 LIMIT 1",[doctor,day,start,end,id])).rows.length)fail(409,'Bác sĩ đã có ca trùng khung giờ.');
    await client.query('UPDATE LICHLAMVIEC SET IdBacSi=$1,NgayLamViec=$2,GioBatDau=$3,GioKetThuc=$4,TrangThai=$5 WHERE IdLichLamViec=$6',[doctor,day,start,end,state,id]);
  }
  await writeRequest(client,row,user,request);
});
