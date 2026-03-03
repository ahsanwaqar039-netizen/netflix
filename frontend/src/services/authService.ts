import api from './api';
import { LoginDto, RegisterDto, AuthResponseDto } from '../types/auth';
import { setCookie, deleteCookie } from 'cookies-next';

export const authService = {
  async login(data: LoginDto): Promise<AuthResponseDto> {
    const response = await api.post<AuthResponseDto>('/auth/login', data);
    const { accessToken, refreshToken } = response.data;
    setCookie('accessToken', accessToken, { maxAge: 60 * 60 * 24 }); // 1 day
    setCookie('refreshToken', refreshToken, { maxAge: 60 * 60 * 24 * 7 }); // 7 days
    return response.data;
  },
  async register(data: RegisterDto): Promise<AuthResponseDto> {
    const response = await api.post<AuthResponseDto>('/auth/register', data);
    const { accessToken, refreshToken } = response.data;
    setCookie('accessToken', accessToken, { maxAge: 60 * 60 * 24 });
    setCookie('refreshToken', refreshToken, { maxAge: 60 * 60 * 24 * 7 });
    return response.data;
  },
  logout() {
    deleteCookie('accessToken');
    deleteCookie('refreshToken');
    deleteCookie('profileId');
    window.location.href = '/login';
  }
};
