export enum ContentType {
  Movie = 0,
  Series = 1
}

export interface ContentDTO {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  videoUrl: string;
  trailerUrl: string;
  genre: string;
  type: ContentType;
  releaseYear: number;
  duration: string;
  rating?: number;
  isFeatured: boolean;
  backgroundImageUrl?: string;
  cast?: string;
}

export interface ContentCreateDTO {
  title: string;
  description: string;
  thumbnailUrl: string;
  videoUrl: string;
  trailerUrl: string;
  genre: string;
  type: ContentType;
  releaseYear: number;
  duration: string;
  isFeatured: boolean;
  backgroundImageUrl?: string;
  cast?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
