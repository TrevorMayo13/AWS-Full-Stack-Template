import axios from 'axios';
import type { AxiosInstance } from 'axios';
import type { ApiResponse, AuthResponse, LoginCredentials, RegisterData } from '../types/index';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: this.getApiBaseUrl(),
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add request interceptor to include auth token
    this.api.interceptors.request.use((config) => {
      const token = localStorage.getItem('authToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    // Add response interceptor for error handling
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          // Token expired or invalid
          localStorage.removeItem('authToken');
          localStorage.removeItem('user');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  private getApiBaseUrl(): string {
    // Always use VITE_API_URL if set, otherwise default based on environment
    if (import.meta.env.VITE_API_URL) {
      return import.meta.env.VITE_API_URL;
    }

    // Check if we're in development mode
    if (import.meta.env.DEV) {
      return 'http://localhost:3001/api'; // Include /api prefix for local development
    }

    // Production fallback
    return '/api';
  }

  // Authentication endpoints
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await this.api.post<ApiResponse<AuthResponse>>('/auth/login', credentials);
    return response.data.data!;
  }

  async register(data: RegisterData): Promise<AuthResponse> {
    const response = await this.api.post<ApiResponse<AuthResponse>>('/auth/register', data);
    return response.data.data!;
  }

  async getProfile(): Promise<any> {
    const response = await this.api.get<ApiResponse>('/auth/profile');
    return response.data.data;
  }

  async refreshToken(): Promise<{ token: string }> {
    const response = await this.api.post<ApiResponse<{ token: string }>>('/auth/refresh');
    return response.data.data!;
  }

  // User endpoints
  async updateProfile(data: { firstName?: string; lastName?: string }): Promise<any> {
    const response = await this.api.put<ApiResponse>('/users/profile', data);
    return response.data.data;
  }

  async deleteAccount(): Promise<void> {
    await this.api.delete('/users/profile');
  }

  // File upload endpoints
  async uploadFile(file: File): Promise<any> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await this.api.post<ApiResponse>('/uploads/single', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data.data;
  }

  async uploadFiles(files: File[]): Promise<any> {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append('files', file);
    });

    const response = await this.api.post<ApiResponse>('/uploads/multiple', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data.data;
  }

  // Health check
  async healthCheck(): Promise<any> {
    const response = await this.api.get<ApiResponse>('/health');
    return response.data.data;
  }
}

export const apiService = new ApiService();
export default apiService;