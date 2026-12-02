import api from './axios';
import type { AuthResponse, LoginPayload, SignupPayload, User } from '../types/auth';

export const signupRequest = async (data: SignupPayload): Promise<AuthResponse> => {
  const res = await api.post<AuthResponse>('/auth/signup', data);
  return res.data;
};

export const loginRequest = async (data: LoginPayload): Promise<AuthResponse> => {
  const res = await api.post<AuthResponse>('/auth/login', data);
  return res.data;
};

export const getCurrentUser = async (): Promise<User> => {
  const res = await api.get<{ user: User }>('/auth/me');
  return res.data.user;
};
