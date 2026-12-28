import axios, { AxiosError } from 'axios';
import type {
  ApiResponse,
  User,
  ManagedUser,
  WalletSummary,
  SubscriptionInfo,
  PixConfig,
  AdminSubscription,
  UserPlan,
  ProviderProfile,
  ProviderPix,
} from '../types';

const API_URL = import.meta.env.VITE_API_AUTH_URL || 'http://localhost:3334';

export const authAxios = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

authAxios.interceptors.request.use((config) => {
  const token = localStorage.getItem('eva_token');
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export async function loginApi(email: string, password: string): Promise<ApiResponse<{ token: string; user: User }>> {
  try {
    const res = await authAxios.post('/api/auth/login', { email, password });
    return res.data;
  } catch (err) {
    const axiosErr = err as AxiosError<ApiResponse<never>>;
    return (
      axiosErr.response?.data || {
        ok: false,
        error: 'Erro ao conectar ao servidor de autenticacao',
      }
    );
  }
}

export async function getMeApi(token: string): Promise<ApiResponse<User>> {
  try {
    const res = await authAxios.get('/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data;
  } catch (err) {
    const axiosErr = err as AxiosError<ApiResponse<never>>;
    return axiosErr.response?.data || { ok: false, error: 'Token invalido' };
  }
}

// ======= COLABORADOR / USUÁRIOS =======
export interface CreateManagedUserPayload {
  name: string;
  email: string;
  password: string;
  phone?: string | null;
  plan: UserPlan;
}

export async function listManagedUsersApi(): Promise<ApiResponse<ManagedUser[]>> {
  try {
    const res = await authAxios.get('/api/users');
    return res.data;
  } catch (err) {
    const axiosErr = err as AxiosError<ApiResponse<never>>;
    return axiosErr.response?.data || { ok: false, error: 'Erro ao carregar usuários' };
  }
}

export async function createManagedUserApi(data: CreateManagedUserPayload): Promise<ApiResponse<ManagedUser>> {
  try {
    const res = await authAxios.post('/api/users', data);
    return res.data;
  } catch (err) {
    const axiosErr = err as AxiosError<ApiResponse<never>>;
    return axiosErr.response?.data || { ok: false, error: 'Erro ao criar usuário' };
  }
}

export async function getWalletApi(): Promise<ApiResponse<WalletSummary>> {
  try {
    const res = await authAxios.get('/api/users/wallet');
    return res.data;
  } catch (err) {
    const axiosErr = err as AxiosError<ApiResponse<never>>;
    return axiosErr.response?.data || { ok: false, error: 'Erro ao carregar carteira' };
  }
}

// ======= ASSINATURA (usuário) =======
export async function getSubscriptionApi(): Promise<ApiResponse<SubscriptionInfo>> {
  try {
    const res = await authAxios.get('/api/subscription/me');
    return res.data;
  } catch (err) {
    const axiosErr = err as AxiosError<ApiResponse<never>>;
    return axiosErr.response?.data || { ok: false, error: 'Erro ao carregar assinatura' };
  }
}

// ======= ADMIN (assinaturas + PIX) =======
export async function listSubscriptionsApi(): Promise<ApiResponse<AdminSubscription[]>> {
  try {
    const res = await authAxios.get('/api/admin/subscriptions');
    return res.data;
  } catch (err) {
    const axiosErr = err as AxiosError<ApiResponse<never>>;
    return axiosErr.response?.data || { ok: false, error: 'Erro ao carregar assinaturas' };
  }
}

export async function extendSubscriptionApi(id: number, days: number): Promise<ApiResponse<AdminSubscription>> {
  try {
    const res = await authAxios.post(`/api/admin/subscriptions/${id}/extend`, { days });
    return res.data;
  } catch (err) {
    const axiosErr = err as AxiosError<ApiResponse<never>>;
    return axiosErr.response?.data || { ok: false, error: 'Erro ao liberar dias' };
  }
}

export async function getPixConfigApi(): Promise<ApiResponse<PixConfig>> {
  try {
    const res = await authAxios.get('/api/admin/pix');
    return res.data;
  } catch (err) {
    const axiosErr = err as AxiosError<ApiResponse<never>>;
    return axiosErr.response?.data || { ok: false, error: 'Erro ao carregar PIX' };
  }
}

export async function updatePixConfigApi(data: PixConfig): Promise<ApiResponse<PixConfig>> {
  try {
    const res = await authAxios.put('/api/admin/pix', data);
    return res.data;
  } catch (err) {
    const axiosErr = err as AxiosError<ApiResponse<never>>;
    return axiosErr.response?.data || { ok: false, error: 'Erro ao salvar PIX' };
  }
}

// ======= PERFIL DO PRESTADOR (usuário) =======
export async function getProviderMeApi(): Promise<ApiResponse<ProviderProfile>> {
  try {
    const res = await authAxios.get('/api/provider/me');
    return res.data;
  } catch (err) {
    const axiosErr = err as AxiosError<ApiResponse<never>>;
    return axiosErr.response?.data || { ok: false, error: 'Erro ao carregar perfil' };
  }
}

export async function updateProviderPhoneApi(phone: string): Promise<ApiResponse<{ phone: string | null }>> {
  try {
    const res = await authAxios.put('/api/provider/phone', { phone });
    return res.data;
  } catch (err) {
    const axiosErr = err as AxiosError<ApiResponse<never>>;
    return axiosErr.response?.data || { ok: false, error: 'Erro ao salvar telefone' };
  }
}

export async function updateProviderPixApi(data: ProviderPix): Promise<ApiResponse<ProviderPix>> {
  try {
    const res = await authAxios.put('/api/provider/pix', data);
    return res.data;
  } catch (err) {
    const axiosErr = err as AxiosError<ApiResponse<never>>;
    return axiosErr.response?.data || { ok: false, error: 'Erro ao salvar PIX' };
  }
}

export async function updateProviderSlugApi(slug: string): Promise<ApiResponse<{ slug: string }>> {
  try {
    const res = await authAxios.put('/api/provider/slug', { slug });
    return res.data;
  } catch (err) {
    const axiosErr = err as AxiosError<ApiResponse<never>>;
    return axiosErr.response?.data || { ok: false, error: 'Erro ao salvar link' };
  }
}
