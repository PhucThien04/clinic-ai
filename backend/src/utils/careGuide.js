const normalize = value => String(value || '').toLowerCase().replace(/đ/g, 'd').normalize('NFD').replace(/[\u0300-\u036f]/g, '');

// Tổng hợp từ phiếu khám; không gọi AI hoặc tự suy ra thuốc/thủ thuật đã thực hiện.
function buildCareGuide(record) {
  const text = normalize(`${record.ChuanDoan || ''} ${record.KetLuan || ''}`.replace(/\s*\[R1:[^\]\r\n]*\]\s*$/, ''));
  const history = (record.tienSuBenh || []).slice(0, 100);
  const historyText = normalize(history.map(item => typeof item === 'string' ? item : `${item.TenBenh || ''} ${item.MoTa || ''}`).join(' '));
  const instructions = [
    'Ưu tiên hướng dẫn và lịch hẹn do bác sĩ điều trị trực tiếp cung cấp.',
    'Vệ sinh răng miệng nhẹ nhàng; trao đổi với bác sĩ về cách làm sạch phù hợp vùng đang điều trị.',
    'Không tự đổi liều, ngừng thuốc hoặc sử dụng kháng sinh khi chưa trao đổi với bác sĩ.',
  ];
  if (/nho|phau thuat|implant|cat chi/.test(text)) instructions.push('Nếu vừa thực hiện thủ thuật, liên hệ bác sĩ để xác nhận chế độ ăn, vệ sinh và thời điểm tái khám phù hợp; không suy ra từ tên chẩn đoán rằng thủ thuật đã được thực hiện.');
  if (history.length) instructions.push('Có tiền sử được ghi nhận: cần nhắc lại bệnh nền và dị ứng với bác sĩ trước khi dùng bất kỳ thuốc hoặc sản phẩm chăm sóc mới.');
  if (/tieu duong|dai thao duong/.test(historyText)) instructions.push('Nếu có đái tháo đường, trao đổi với bác sĩ điều trị về kế hoạch ăn uống và theo dõi đường huyết phù hợp trong quá trình chăm sóc răng miệng.');
  if (historyText.includes('huyet ap')) instructions.push('Thông báo tình trạng huyết áp và thuốc đang dùng trước mỗi lần điều trị; không tự ngừng thuốc.');
  if (historyText.includes('di ung')) instructions.push('Cung cấp tên chất/thuốc từng gây dị ứng và biểu hiện đã gặp; không tự thử lại sản phẩm nghi gây phản ứng.');
  if (/tai kham|cat chi/.test(text)) instructions.push('Xác nhận lịch tái khám/cắt chỉ với phòng khám theo kết luận của bác sĩ; không tự suy ra thời điểm từ phiếu tham khảo này.');
  return {
    instructions,
    warning: 'Khó thở, khó nuốt, sưng lan mặt/cổ hoặc chảy máu không cầm cần được cấp cứu ngay. Đau/sưng tăng hoặc sốt sau khám cần liên hệ cơ sở điều trị sớm.',
    disclaimer: 'Hướng dẫn tham khảo tổng hợp từ phiếu khám, không thay thế chỉ định của bác sĩ điều trị.',
    llmUsed: false,
  };
}

module.exports = {buildCareGuide};
