import api from './api';
import { ContentDTO, PaginatedResponse } from '../types/content';

export const contentService = {
  async getFeatured(): Promise<ContentDTO[]> {
    const response = await api.get<ContentDTO[]>('/content/featured');
    return response.data;
  },
  async getTrending(): Promise<ContentDTO[]> {
    const response = await api.get<ContentDTO[]>('/content/trending');
    return response.data;
  },
  async getPopular(): Promise<ContentDTO[]> {
    const response = await api.get<PaginatedResponse<ContentDTO>>('/content?pageSize=20');
    return response.data.items;
  },
  async getNewReleases(): Promise<ContentDTO[]> {
    const currentYear = new Date().getFullYear();
    const response = await api.get<PaginatedResponse<ContentDTO>>(`/content?year=${currentYear}&pageSize=20`);
    return response.data.items;
  },
  async getRecommendations(profileId: string): Promise<ContentDTO[]> {
    const response = await api.get<ContentDTO[]>(`/recommendation/for-you?profileId=${profileId}`);
    return response.data;
  },
  async getGenreContent(genre: string): Promise<ContentDTO[]> {
    const response = await api.get<PaginatedResponse<ContentDTO>>(`/content?genre=${genre}&pageSize=20`);
    return response.data.items;
  },
  async getById(id: string): Promise<ContentDTO> {
    const response = await api.get<ContentDTO>(`/content/${id}`);
    return response.data;
  },
  async search(query: string): Promise<ContentDTO[]> {
    const response = await api.get<ContentDTO[]>(`/content/search?q=${encodeURIComponent(query)}`);
    return response.data;
  },
  async getSimilar(id: string): Promise<ContentDTO[]> {
    const response = await api.get<ContentDTO[]>(`/recommendation/similar/${id}`);
    return response.data;
  },
  async getContinueWatching(profileId: string): Promise<ContentDTO[]> {
    const response = await api.get<ContentDTO[]>(`/watch/continue-watching/${profileId}`);
    return response.data;
  },
  async getPaginated(genre?: string, type?: number, year?: number, page: number = 1, pageSize: number = 20): Promise<PaginatedResponse<ContentDTO>> {
    const params = new URLSearchParams();
    if (genre) params.append('genre', genre);
    if (type !== undefined) params.append('type', type.toString());
    if (year) params.append('year', year.toString());
    params.append('page', page.toString());
    params.append('pageSize', pageSize.toString());
    
    const response = await api.get<PaginatedResponse<ContentDTO>>(`/content?${params.toString()}`);
    return response.data;
  },
};
