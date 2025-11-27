import api from './api';
import type { LoginRequest, LoginResponse } from '../types';

export const authService = {
    login: async (credentials: LoginRequest): Promise<LoginResponse> => {
        const response = await api.post<LoginResponse>('/auth/login-ldap', credentials);
        return response.data;
    },

    logout: () => {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('username');
    },

    getToken: () => localStorage.getItem('access_token'),

    getUsername: () => localStorage.getItem('username'),

    isAuthenticated: () => !!localStorage.getItem('access_token'),
};
