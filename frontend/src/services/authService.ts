import API from './api';

interface LoginCredentials {
  TenTaiKhoan: string;
  MatKhau: string;
}

export interface RegisterData {
  TenTaiKhoan: string;
  MatKhau: string;
  HoTen: string;
  CCCD: string;
  NgaySinh?: string;
  GioiTinh?: string;
  Email?: string;
  SoDienThoai: string;
  DiaChi?: string;
  VaiTro: string;
}

export const authService = {
  updateCurrentUser: (data: Record<string,unknown>|object) => {
    const current=authService.getCurrentUser();
    if(current){sessionStorage.setItem('user',JSON.stringify({...current,...data}));window.dispatchEvent(new Event('auth-user-updated'));}
  },
  register: async (data: RegisterData) => {
    const response = await API.post('/auth/register', data);
    return response.data;
  },

  login: async (credentials: LoginCredentials) => {
    const response = await API.post('/auth/login', credentials);
    if (response.data.token) {
      sessionStorage.setItem('token', response.data.token);
      sessionStorage.setItem('user', JSON.stringify(response.data.user));
      window.dispatchEvent(new Event('auth-user-updated'));
    }
    return response.data;
  },

  logout: () => {
    // Chỉ kết thúc session; giữ clinic_notif_read_* và clinic_notif_seen_at_*, clinic_notif_activity_* trong localStorage.
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
    window.dispatchEvent(new Event('auth-user-updated'));
  },

  getCurrentUser: () => {
    const userStr = sessionStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  }
};
