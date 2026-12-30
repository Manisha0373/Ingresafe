import { apiClient } from './apiClient';
import type {
  ApiStatusResponse,
  CreateAccountRequest,
  CreateAccountResponse,
  LoginRequest,
  LoginResponse,
  ResetPasswordRequest,
} from '../types/api';

export const authService = {
  async login(payload: LoginRequest): Promise<LoginResponse> {
    const { data } = await apiClient.post<LoginResponse>('login/', payload);
    return data;
  },

  async createAccount(payload: CreateAccountRequest): Promise<CreateAccountResponse> {
    const { data } = await apiClient.post<CreateAccountResponse>('create-account/', payload);
    return data;
  },

  async resetPassword(payload: ResetPasswordRequest): Promise<ApiStatusResponse> {
    const { data } = await apiClient.post<ApiStatusResponse>('reset-password/', payload);
    return data;
  },
};
