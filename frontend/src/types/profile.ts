export interface ProfileDto {
  id: string;
  name: string;
  avatarUrl: string;
}

export interface ProfileCreateDto {
  name: string;
  avatarUrl?: string;
}
