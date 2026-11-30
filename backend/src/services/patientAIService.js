const pool = require('../config/db');
const examination = require('./examinationService');
const {fail} = require('../utils/managementUtils');

async function callAssistant(path, payload) {
  const configured = Number(process.env.AI_SERVICE_TIMEOUT_MS || 25000);
  const timeout = configured > 0 && configured <= 120000 ? configured : 25000;
  try {
    const response = await fetch(`${(process.env.AI_SERVICE_URL || 'http://localhost:8000').replace(/\/$/, '')}/api/v1/${path}`, {
      method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(payload),
      signal: AbortSignal.timeout(timeout), redirect: 'error',
    });
    if (!response.ok) throw new Error('upstream');
    const reader = response.body.getReader(); const chunks = []; let size = 0;
    try { for (;;) { const {done, value} = await reader.read(); if (done) break; size += value.length; if (size > 100000) { await reader.cancel(); throw new Error('limit'); } chunks.push(value); } }
    finally { reader.releaseLock(); }
    const data = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    const lines = path === 'triage' ? data.preparation : data.instructions;
    if (!Array.isArray(lines) || !lines.length || lines.length > 20 || lines.some(line => typeof line !== 'string' || !line.trim() || line.length > 2000) ||
        typeof data.warning !== 'string' || data.warning.length > 3000 || typeof data.disclaimer !== 'string' || data.disclaimer.length > 1000 || typeof data.llmUsed !== 'boolean') throw new Error('contract');
    if (path === 'triage' && (typeof data.summary !== 'string' || data.summary.length > 3000 || !['urgent', 'routine'].includes(data.urgency))) throw new Error('contract');
    if(path==='triage'){
      if(data.metadata&&(data.metadata.llmUsed!==data.llmUsed||(data.metadata.model!==null&&(typeof data.metadata.model!=='string'||data.metadata.model.length>200))||
        (data.metadata.fallbackReason!==null&&(typeof data.metadata.fallbackReason!=='string'||data.metadata.fallbackReason.length>100))))throw new Error('metadata');
      data.metadata=data.metadata||{llmUsed:data.llmUsed,model:null,fallbackReason:data.llmUsed?null:'unknown'};
    }
    return data;
  } catch { fail(502, 'Trợ lý hiện chưa khả dụng. Vui lòng liên hệ phòng khám để được hỗ trợ.'); }
}

exports.triage = async symptoms => {
  if (typeof symptoms !== 'string' || symptoms.trim().length < 5 || symptoms.length > 1500) fail(400, 'Vui lòng mô tả triệu chứng từ 5 đến 1.500 ký tự.');
  const services = (await pool.query(`SELECT IdDichVu AS "IdDichVu", TenDichVu AS "TenDichVu" FROM DICHVU
    WHERE TrangThai IN ('Hiển thị','Hoạt động') ORDER BY IdDichVu LIMIT 300`)).rows;
  const result = await callAssistant('triage', {symptoms: symptoms.trim(), services});
  if (result.service) {
    const found = services.find(service => service.IdDichVu === result.service.IdDichVu);
    if (!found || found.TenDichVu !== result.service.TenDichVu) fail(502, 'Trợ lý trả dịch vụ không hợp lệ.');
    result.service = found;
  } else result.service = null;
  if (result.urgency === 'urgent') result.service = null;
  return result;
};

exports.careGuide = async (id, user) => {
  if (typeof id !== 'string' || !/^HS[A-Za-z0-9]{11}$/.test(id)) fail(400, 'Mã hồ sơ không hợp lệ.');
  const owner = (await pool.query('SELECT IdTaiKhoan AS "IdTaiKhoan" FROM HOSOBENHNHAN WHERE IdHoSoBenhNhan=$1', [id])).rows[0];
  if (!owner) fail(404, 'Không tìm thấy hồ sơ.');
  if (user.VaiTro === 'Bệnh nhân' && owner.IdTaiKhoan !== user.IdTaiKhoan) fail(403, 'Bạn không có quyền xem hồ sơ này.');
  const record = await examination.getPatientExamInfo(id);
  if (!record?.IdChiTietLD || record.TrangThaiLich !== 'Hoàn thành') fail(409, 'Chỉ xuất phiếu cho lượt khám đã hoàn thành.');
  const guide = await callAssistant('care-guide', {ChuanDoan: record.ChuanDoan || '', KetLuan: record.KetLuan || '',
    tienSuBenh: record.tienSuBenh.slice(0, 100).map(item => item.TenBenh)});
  const clinic = (await pool.query(`SELECT TenPhongKham AS "TenPhongKham",DiaChi AS "DiaChi",SoDienThoai AS "SoDienThoai",Email AS "Email"
    FROM PHONGKHAM p JOIN LICHLAMVIEC l ON l.IdPhongKham=p.IdPhongKham
    JOIN CHITIETLICHDAT c ON c.IdLichLamViec=l.IdLichLamViec WHERE c.IdChiTietLD=$1`, [record.IdChiTietLD])).rows[0];
  return {...guide, exam: record, clinicInfo: clinic};
};
