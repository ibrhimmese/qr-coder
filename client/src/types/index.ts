export interface User {
  id: number;
  name: string;
  surname: string;
  email: string;
  phone?: string;
  role: string;
}

export interface QRCode {
  id: number;
  userId?: number;
  createdAt: string;
  updatedAt?: string;
  user?: User;
  qrCodeUrl?: string;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: User;
}

export interface LoginRequest {
  emailOrPhone: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  surname: string;
  email: string;
  phone?: string;
  password: string;
}

export interface ScanQRRequest {
  qrCodeId: number;
}
