import type { SubscriptionStatus, UserPlan } from '../types';

type BadgeVariant = 'primary' | 'success' | 'danger' | 'warning' | 'neutral';

export const planLabel: Record<UserPlan, string> = {
  trial: 'Teste',
  plus: 'Plus',
};

export const planPriceLabel: Record<UserPlan, string> = {
  trial: 'Grátis por 30 dias',
  plus: 'R$ 69,99 / mês',
};

export const statusLabel: Record<SubscriptionStatus, string> = {
  trial: 'Em teste',
  active: 'Ativa',
  expired: 'Expirada',
  pending: 'Aguardando liberação',
};

export const statusVariant: Record<SubscriptionStatus, BadgeVariant> = {
  trial: 'warning',
  active: 'success',
  expired: 'danger',
  pending: 'neutral',
};

/** Formata uma data ISO em dd/mm/aaaa. */
export function formatDate(iso: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('pt-BR');
}

/** Preço mensal do plano Plus, em centavos. */
export const PLUS_PRICE_CENTS = 6999;

export type Remaining = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
};

/** Divide o tempo restante até uma data em dias, horas, minutos e segundos. */
export function splitRemaining(iso: string | null, now: number = Date.now()): Remaining {
  const empty: Remaining = { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  if (!iso) return empty;
  const target = new Date(iso).getTime();
  if (!Number.isFinite(target)) return empty;
  const diff = target - now;
  if (diff <= 0) return empty;
  const total = Math.floor(diff / 1000);
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
    expired: false,
  };
}
