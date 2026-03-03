import axios from 'axios';
import api from './api';
import { ContentDTO } from '@/types/content';

const AI_URL = process.env.NEXT_PUBLIC_AI_URL || 'http://localhost:8001';

const aiApi = axios.create({ baseURL: AI_URL });

interface RecommendationItem {
  contentId: string;
  score: number;
}

async function hydrateContentIds(ids: string[]): Promise<ContentDTO[]> {
  const results = await Promise.allSettled(
    ids.map((id) => api.get<ContentDTO>(`/content/${id}`).then((r) => r.data))
  );
  return results
    .filter((r): r is PromiseFulfilledResult<ContentDTO> => r.status === 'fulfilled')
    .map((r) => r.value);
}

export const aiService = {
  async getForYou(profileId: string): Promise<ContentDTO[]> {
    try {
      const res = await aiApi.post<{ recommendations: RecommendationItem[] }>(
        '/recommend/for-you',
        { profileId }
      );
      const ids = res.data.recommendations.map((r) => r.contentId);
      return hydrateContentIds(ids);
    } catch (err) {
      console.warn('[AI] for-you failed, falling back to popular:', err);
      return [];
    }
  },
  async getSimilar(contentId: string): Promise<ContentDTO[]> {
    try {
      const res = await aiApi.post<{ similar: RecommendationItem[] }>(
        '/recommend/similar',
        { contentId }
      );
      const ids = res.data.similar.map((r) => r.contentId);
      return hydrateContentIds(ids);
    } catch (err) {
      console.warn('[AI] similar failed:', err);
      return [];
    }
  },
  async getTrending(): Promise<ContentDTO[]> {
    try {
      const res = await aiApi.get<{ trending: { contentId: string; watches: number }[] }>(
        '/recommend/trending'
      );
      const ids = res.data.trending.map((r) => r.contentId);
      return hydrateContentIds(ids);
    } catch (err) {
      console.warn('[AI] trending failed:', err);
      return [];
    }
  },
};
