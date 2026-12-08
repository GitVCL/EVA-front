import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../../components/AppLayout';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Badge from '../../components/Badge';
import { Users, Wallet, TrendingUp, UserPlus, ArrowRight, Loader2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { getWalletApi } from '../../api/auth';
import type { WalletSummary } from '../../types';
import { formatBRL } from '../../utils/currency';

const Stat: React.FC<{ icon: React.ReactNode; label: string; value: React.ReactNode }> = ({ icon, label, value }) => (
  <Card variant="default" padding="md">
    <div className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 bg-primary/10 text-primary mb-2.5">
      {icon}
    </div>
    <p className="text-2xl font-extrabold tracking-tight">{value}</p>
    <p className="text-[10.5px] text-text-muted font-semibold uppercase tracking-wider">{label}</p>
  </Card>
);

const ColaboradorHomePage: React.FC = () => {
  const { user } = useAuth();
  const nav = useNavigate();
  const [wallet, setWallet] = useState<WalletSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      const res = await getWalletApi();
      if (!cancelled && res.ok && res.data) setWallet(res.data);
      if (!cancelled) setLoading(false);
    })();
    return () => { cancelled = true; };
  }, []);

  return (
    <AppLayout variant="colaborador" showLogout>
      <div className="w-full px-4 pt-4 pb-4 flex flex-col gap-4">
        <div>
          <p className="text-text-muted text-sm">Olá,</p>
          <h2 className="text-2xl font-extrabold tracking-tight -mt-0.5">
            {user?.name?.split(' ')[0] || 'Colaborador'} 👋
          </h2>
        </div>

        {loading ? (
          <div className="py-10 flex items-center justify-center">
            <Loader2 className="w-7 h-7 animate-spin text-primary" />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3">
              <Stat icon={<Users className="w-5 h-5" />} label="Contas criadas" value={wallet?.totalUsers ?? 0} />
              <Stat icon={<TrendingUp className="w-5 h-5" />} label="Contas ativas" value={wallet?.activeUsers ?? 0} />
              <Stat icon={<Wallet className="w-5 h-5" />} label="Mensalidades" value={formatBRL(wallet?.monthlyRevenueCents ?? 0)} />
              <Stat icon={<Wallet className="w-5 h-5" />} label={`Sua comissão (${wallet?.commissionPercent ?? 50}%)`} value={formatBRL(wallet?.commissionCents ?? 0)} />
            </div>

            <Card variant="elevated" padding="md">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="font-bold">Carteira</h3>
                  <p className="text-xs text-text-muted">Você recebe {wallet?.commissionPercent ?? 50}% de cada mensalidade</p>
                </div>
                <Badge variant="primary">{formatBRL(wallet?.commissionCents ?? 0)}/mês</Badge>
              </div>
              <Button
                variant="outline"
                size="md"
                fullWidth
                iconRight={<ArrowRight className="w-4 h-4" />}
                onClick={() => nav('/colaborador/carteira')}
              >
                Ver carteira detalhada
              </Button>
            </Card>

            <Card variant="default" padding="md">
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-2xl bg-primary text-bg shrink-0 flex items-center justify-center">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-base">Criar conta de cliente</h3>
                  <p className="text-xs text-text-dim mt-0.5">
                    Cadastre um novo usuário e defina a mensalidade da conta.
                  </p>
                  <Button
                    size="md"
                    fullWidth
                    className="mt-3"
                    iconRight={<ArrowRight className="w-4 h-4" />}
                    onClick={() => nav('/colaborador/usuarios')}
                  >
                    Nova conta
                  </Button>
                </div>
              </div>
            </Card>
          </>
        )}
      </div>
    </AppLayout>
  );
};

export default ColaboradorHomePage;
