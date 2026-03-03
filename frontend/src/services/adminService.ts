import api from './api';
import { ContentDTO, ContentCreateDTO } from '../types/content';
import { UserDto } from '../types/auth';

export interface AdminStats {
  totalUsers: number;
  totalContent: number;
  totalProfiles: number;
  totalWatchHistory: number;
}

export const adminService = {
  async getStats(): Promise<AdminStats> {
    const response = await api.get<AdminStats>('/admin/stats');
    return response.data;
  },
  async getUsers(): Promise<UserDto[]> {
    const response = await api.get<UserDto[]>('/admin/users');
    return response.data;
  },
  async createContent(data: ContentCreateDTO): Promise<ContentDTO> {
    const response = await api.post<ContentDTO>('/admin/content', data);
    return response.data;
  },
  async updateContent(id: string, data: ContentCreateDTO): Promise<ContentDTO> {
    const response = await api.put<ContentDTO>(`/admin/content/${id}`, data);
    return response.data;
  },
  async deleteContent(id: string): Promise<void> {
    await api.delete(`/admin/content/${id}`);
  },
  async getUploadUrl(fileName: string, contentType: string): Promise<{ uploadUrl: string; fileKey: string }> {
    const response = await api.get('/admin/s3-upload-url', {
      params: { fileName, contentType }
    });
    return response.data;
  }
};
