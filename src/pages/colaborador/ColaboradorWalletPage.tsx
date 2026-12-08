import React, { useEffect, useState } from 'react';
import AppLayout from '../../components/AppLayout';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import { Wallet, Users, TrendingUp, Loader2, Info } from 'lucide-react';
import { getWalletApi, listManagedUsersApi } from '../../api/auth';
import type { ManagedUser, WalletSummary } from '../../types';
import { formatBRL } from '../../utils/currency';
import { planLabel, statusLabel, statusVariant } from '../../utils/subscription';

const ColaboradorWalletPage: React.FC = () => {
  const [wallet, setWallet] = useState<WalletSummary | null>(null);
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      const [w, u] = await Promise.all([getWalletApi(), listManagedUsersApi()]);
      if (cancelled) return;
      if (w.ok && w.data) setWallet(w.data);
      if (u.ok && u.data) setUsers(u.data);
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, []);

  const percent = wallet?.commissionPercent ?? 50;

  return (
    <AppLayout variant="colaborador" title="Carteira" showBack>
      <div className="w-full px-4 pt-4 pb-4 flex flex-col gap-4">
        {loading ? (
          <div className="py-16 flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            <Card variant="elevated" padding="lg" className="bg-gradient-to-br from-primary/10 via-bg-elev to-bg-elev border-primary/20">
              <div className="flex items-center gap-2 text-text-dim text-xs font-semibold uppercase tracking-wider">
                <Wallet className="w-4 h-4 text-primary" />
                Comissão mensal ({percent}%)
              </div>
              <p className="text-4xl font-black tracking-tight mt-2 text-primary">
                {formatBRL(wallet?.commissionCents ?? 0)}
              </p>
              <p className="text-xs text-text-dim mt-1">
                Sobre {formatBRL(wallet?.monthlyRevenueCents ?? 0)} em mensalidades ativas
              </p>

              <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-border/60">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-lg font-extrabold leading-none">{wallet?.totalUsers ?? 0}</p>
                    <p className="text-[10.5px] text-text-muted uppercase tracking-wider font-semibold">Contas</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-success/10 text-success flex items-center justify-center shrink-0">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-lg font-extrabold leading-none">{wallet?.activeUsers ?? 0}</p>
                    <p className="text-[10.5px] text-text-muted uppercase tracking-wider font-semibold">Ativas</p>
                  </div>
                </div>
              </div>
            </Card>

            <div className="flex items-start gap-2 rounded-2xl px-3.5 py-3 bg-bg-elev/50 border border-border/50">
              <Info className="w-4 h-4 text-text-muted shrink-0 mt-0.5" />
              <p className="text-xs text-text-dim leading-snug">
                A comissão considera apenas contas com assinatura válida. Contas em teste, expiradas ou aguardando liberação não geram comissão.
              </p>
            </div>

            <div>
              <h3 className="font-bold text-lg mb-2.5">Detalhamento por conta</h3>
              {users.length === 0 ? (
                <Card padding="lg" className="text-center">
                  <p className="text-text-dim text-sm">Nenhuma conta criada ainda.</p>
                </Card>
              ) : (
                <div className="flex flex-col gap-2.5">
                  {users.map((u) => {
                    const billable = u.status === 'trial' || u.status === 'active';
                    const share = billable ? Math.round((u.monthlyFeeCents * percent) / 100) : 0;
                    return (
                      <Card key={u.id} variant="default" padding="md">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="font-semibold text-sm truncate">{u.name}</p>
                              <Badge variant="neutral" size="sm">{planLabel[u.plan]}</Badge>
                              <Badge variant={statusVariant[u.status]} size="sm">{statusLabel[u.status]}</Badge>
                            </div>
                            <p className="text-xs text-text-muted mt-0.5">
                              Mensalidade {u.monthlyFeeCents > 0 ? formatBRL(u.monthlyFeeCents) : 'grátis'}
                            </p>
                          </div>
                          <div className="text-right shrink-0">
                            <p className={`font-bold ${billable ? 'text-primary' : 'text-text-muted'}`}>
                              {formatBRL(share)}
                            </p>
                            <p className="text-[10px] text-text-muted uppercase tracking-wider font-semibold">
                              sua parte
                            </p>
                          </div>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
};

export default ColaboradorWalletPage;
