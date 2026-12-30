import { apiClient } from './apiClient';
import type { ApiStatusResponse, ProfileResponse } from '../types/api';

export interface UpdateProfilePayload {
  full_name: string;
  pregnancy_week: string | number;
  allergies: string;
  profile_pic?: File | null;
}

export const profileService = {
  async getProfile(): Promise<ProfileResponse> {
    const { data } = await apiClient.get<ProfileResponse>('profile/');
    return data;
  },

  async updateProfile(payload: UpdateProfilePayload): Promise<ApiStatusResponse> {
    const formData = new FormData();
    formData.append('full_name', payload.full_name);
    if (payload.pregnancy_week !== '' && payload.pregnancy_week !== null && payload.pregnancy_week !== undefined) {
      formData.append('pregnancy_week', String(payload.pregnancy_week));
    }
    formData.append('allergies', payload.allergies ?? '');
    if (payload.profile_pic) {
      formData.append('profile_pic', payload.profile_pic);
    }

    const { data } = await apiClient.post<ApiStatusResponse>('profile/update/', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return data;
  },
};
