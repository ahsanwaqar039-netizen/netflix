import api from './api';
import { ProfileDto, ProfileCreateDto } from '../types/profile';
import { setCookie } from 'cookies-next';

export const profileService = {
  async getProfiles(): Promise<ProfileDto[]> {
    const response = await api.get<ProfileDto[]>('/profiles');
    return response.data;
  },
  async createProfile(data: ProfileCreateDto): Promise<ProfileDto> {
    const response = await api.post<ProfileDto>('/profiles', data);
    return response.data;
  },
  selectProfile(profileId: string) {
    setCookie('profileId', profileId, { maxAge: 60 * 60 * 24 * 7 });
  }
};
