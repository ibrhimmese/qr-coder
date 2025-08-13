import axios from 'axios';
import { AuthResponse, LoginRequest, RegisterRequest, ScanQRRequest, QRCode } from '../types';

const API_BASE_URL ='http://192.168.1.11:3000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await api.post('/auth/login', data);
    return response.data;
  },

  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const response = await api.post('/auth/register', data);
    return response.data;
  },
};

export const qrCodeAPI = {
  create: async (): Promise<{ message: string; qrCode: { id: number; createdAt: string } }> => {
    const response = await api.post('/qrcode/create');
    return response.data;
  },

  scanOrAddQR: async (data: ScanQRRequest): Promise<any> => {
    const response = await api.post('/qrcode/scanOrAddQR', data);
    return response.data;
  },

  getAll: async (): Promise<{ qrCodes: QRCode[] }> => {
    const response = await api.get('/qrcode/all');
    return response.data;
  },
};

export default api;
