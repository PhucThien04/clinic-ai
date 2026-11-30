import type {EventItem} from '../services/clinicService';
import {formatDateTime} from './dateUtils';

export function eventTimeLabel(event:EventItem) {
  const start=formatDateTime(event.ThoiGianBatDau);
  const end=formatDateTime(event.ThoiGianKetThuc);
  return start&&end?`Từ ${start} đến ${end}`:start?`Từ ${start}`:end?`Đến ${end}`:'Liên hệ để biết thời gian áp dụng';
}
