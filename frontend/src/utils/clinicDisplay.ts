import type {ClinicInfo} from '../services/clinicService';
import {formatClinicHours} from './dateUtils';

export const fallbackServices = ['Danh mục dịch vụ đang được cập nhật'];

export const getClinicDisplay = (info: ClinicInfo|null) => ({
  name: info?.TenPhongKham || 'Nha Khoa Đức Tín',
  description: info?.GioiThieu || 'Đồng hành cùng bạn trong việc chăm sóc sức khỏe răng miệng, từ thăm khám, tư vấn đến theo dõi quá trình điều trị.',
  address: info?.DiaChi || 'Địa chỉ đang được cập nhật',
  phone: info?.SoDienThoai || 'Hotline đang được cập nhật',
  phoneHref: info?.SoDienThoai ? `tel:${info.SoDienThoai}` : undefined,
  email: info?.Email || 'Email đang được cập nhật',
  emailHref: info?.Email ? `mailto:${info.Email}` : undefined,
  hours: info?.GioMoCua&&info?.GioDongCua?formatClinicHours(info.GioMoCua, info.GioDongCua):'Giờ làm việc đang được cập nhật',
});

export const formatServicePrice = (price: string) => {
  const amount = Number(price);
  return Number.isFinite(amount) && amount >= 0 ? `${amount.toLocaleString('vi-VN')} VNĐ` : 'Liên hệ tư vấn';
};
