export type UserRole = 'admin' | 'super' | 'colaborador' | 'user';

export type UserPlan = 'trial' | 'plus';
export type SubscriptionStatus = 'trial' | 'active' | 'expired' | 'pending';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

export interface ManagedUser {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  active: boolean;
  plan: UserPlan;
  expiresAt: string | null;
  status: SubscriptionStatus;
  daysRemaining: number;
  monthlyFeeCents: number;
  slug: string | null;
  createdById: number | null;
  createdAt: string;
}

export interface PixConfig {
  key: string;
  holder: string;
  qrImageUrl: string;
}

export interface SubscriptionInfo {
  plan: UserPlan;
  status: SubscriptionStatus;
  expiresAt: string | null;
  daysRemaining: number;
  priceCents: number;
  valid: boolean;
  pix: PixConfig;
}

export interface AdminSubscription {
  id: number;
  name: string;
  email: string;
  plan: UserPlan;
  status: SubscriptionStatus;
  expiresAt: string | null;
  daysRemaining: number;
  monthlyFeeCents: number;
  active: boolean;
  colaborador: { id: number; name: string; email: string } | null;
}

export interface WalletSummary {
  totalUsers: number;
  activeUsers: number;
  monthlyRevenueCents: number;
  commissionPercent: number;
  commissionCents: number;
}

export interface Class {
  id: number;
  name: string;
  description: string | null;
  level: string;
  durationMinutes: number;
  maxCapacity: number;
  priceCents?: number;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Schedule {
  id: number;
  classId: number;
  date: string;
  startTime: string;
  endTime: string;
  capacity: number;
  active: boolean;
  class?: { id: number; name: string; durationMinutes: number };
  booked?: number;
  available?: boolean;
}

export interface Student {
  id?: number;
  name: string;
  phone: string;
  email?: string | null;
}

export interface Appointment {
  id: number;
  studentId: number;
  scheduleId: number;
  status: 'pending' | 'confirmed' | 'cancelled' | 'attended' | 'missed';
  notes?: string | null;
  createdAt?: string;
  student?: Student;
  schedule?: Schedule & { class?: Class };
  /** Contato do profissional; só vem na resposta de criação. */
  provider?: { name: string; phone: string | null; slug: string | null } | null;
}

/** Perfil do prestador (usuário logado) — link público e PIX próprio. */
export interface ProviderProfile {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  slug: string | null;
  pix: ProviderPix;
}

export interface ProviderPix {
  key: string;
  holder: string;
  qrImageUrl: string;
}

/** Vitrine pública do prestador, consumida pelo cliente via link /u/:slug. */
export interface PublicProvider {
  id: number;
  name: string;
  slug: string;
  pixKey: string | null;
  pixHolder: string | null;
  pixQrImageUrl: string | null;
  classes: Array<{
    id: number;
    name: string;
    description: string | null;
    durationMinutes: number;
    priceCents: number;
  }>;
  schedules: Array<{
    id: number;
    classId: number;
    date: string;
    startTime: string;
    endTime: string;
    capacity: number;
    booked: number;
    available: boolean;
    className: string;
    classDurationMinutes: number;
    classPriceCents: number;
  }>;
}

export interface ApiResponse<T> {
  ok: boolean;
  data?: T;
  error?: string;
  details?: Record<string, string[]>;
  token?: string;
  user?: User;
}

export type BookingStep = 'class' | 'date' | 'time' | 'info' | 'confirm';

export interface BookingData {
  step: BookingStep;
  classId: number | null;
  className?: string;
  date: string | null;
  scheduleId: number | null;
  startTime?: string;
  endTime?: string;
  durationMinutes?: number;
  student: Student;
}
