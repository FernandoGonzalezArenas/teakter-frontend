/*
servicio para el AuthController, conecta los endpoints de el backend con el frontend
*/

import apiClient from "./client";
import { RegisterRequest, LoginRequest, AuthResponse } from '../types/auth';

export const authApi = {
register: (data: RegisterRequest) =>
    apiClient.post<string>('/auth/register', data),

login: (data: LoginRequest) =>
    apiClient.post<AuthResponse>('/auth/login', data),

refresh: () =>
    apiClient.post<AuthResponse>('/auth/refresh'),

logout: () =>
    apiClient.post<string>('/auth/logout'),

me: () =>
    apiClient.get('/auth/me'),

verifyAccount: (token: string) =>
    apiClient.post<string>(`/auth/verify?token=${token}`),

};
