import React, { useEffect, useState } from 'react';
import AppLayout from '../../components/AppLayout';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Badge from '../../components/Badge';
import { useToast } from '../../components/Toast';
import {
  Loader2, Crown, Clock, QrCode, Copy, Check, CalendarClock, AlertTriangle, Lock, RefreshCw, Gift,
} from 'lucide-react';
import { getSubscriptionApi } from '../../api/auth';
import type { SubscriptionInfo } from '../../types';
import { formatBRL } from '../../utils/currency';
import { planLabel, statusLabel, statusVariant, formatDate, splitRemaining, PLUS_PRICE_CENTS } from '../../utils/subscription';

const CountdownBox: React.FC<{ value: number; label: string }> = ({ value, label }) => (
  <div className="flex-1 rounded-xl bg-bg-elev/70 border border-border/60 py-2 flex flex-col items-center">
    <span className="text-xl font-black tabular-nums leading-none">{String(value).padStart(2, '0')}</span>
    <span className="text-[10px] text-text-muted uppercase tracking-wider font-semibold mt-1">{label}</span>
  </div>
);

const AssinaturaPage: React.FC = () => {
  const [sub, setSub] = useState<SubscriptionInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const { showToast } = useToast();

  const load = async () => {
    setLoading(true);
    const res = await getSubscriptionApi();
    if (res.ok && res.data) setSub(res.data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  // Mantém o contador atualizado a cada segundo enquanto a assinatura estiver válida.
  useEffect(() => {
    if (!sub?.valid || !sub.expiresAt) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [sub]);

  const copyKey = async () => {
    if (!sub?.pix.key) return;
    try {
      await navigator.clipboard.writeText(sub.pix.key);
      setCopied(true);
      showToast('Código PIX copiado', 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Não foi possível copiar o código', 'error');
    }
  };

  if (loading) {
    return (
      <AppLayout variant="full" title="Assinatura" showLogout>
        <div className="min-h-[60dvh] flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </AppLayout>
    );
  }

  if (!sub) {
    return (
      <AppLayout variant="full" title="Assinatura" showLogout>
        <div className="px-4 py-10">
          <Card padding="lg" className="text-center">
            <AlertTriangle className="w-10 h-10 mx-auto text-warning mb-2" />
            <h3 className="font-semibold">Não foi possível carregar</h3>
            <Button className="mt-4" iconLeft={<RefreshCw className="w-4 h-4" />} onClick={load}>
              Tentar novamente
            </Button>
          </Card>
        </div>
      </AppLayout>
    );
  }

  const blocked = !sub.valid;
  // O plano Teste, enquanto ativo, não exige pagamento — só mostra o contador.
  const showPayment = sub.plan === 'plus' || !sub.valid;
  const rem = splitRemaining(sub.expiresAt, now);

  return (
    <AppLayout variant={blocked ? 'full' : 'user'} title="Assinatura" showLogout>
      <div className="w-full px-4 pt-4 pb-8 flex flex-col gap-4">
        {blocked && (
          <div className="flex items-start gap-3 rounded-2xl px-4 py-3.5 bg-danger/10 border border-danger/25 text-danger">
            <Lock className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-sm">
                {sub.status === 'expired' ? 'Sua assinatura expirou' : 'Aguardando liberação'}
              </p>
              <p className="text-xs mt-0.5 leading-snug">
                Regularize o pagamento abaixo para voltar a usar o sistema. O acesso fica limitado a esta página até a liberação.
              </p>
            </div>
          </div>
        )}

        <Card
          variant="elevated"
          padding="lg"
          className={sub.valid
            ? 'bg-gradient-to-br from-primary/10 via-bg-elev to-bg-elev border-primary/20'
            : 'bg-gradient-to-br from-danger/10 via-bg-elev to-bg-elev border-danger/20'}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-text-dim text-xs font-semibold uppercase tracking-wider">
              {sub.plan === 'plus' ? <Crown className="w-4 h-4 text-primary" /> : <Clock className="w-4 h-4 text-primary" />}
              Plano {planLabel[sub.plan]}
            </span>
            <Badge variant={statusVariant[sub.status]} size="md">{statusLabel[sub.status]}</Badge>
          </div>

          <p className="text-3xl font-black tracking-tight mt-3">
            {sub.plan === 'plus' ? `${formatBRL(sub.priceCents)}` : 'Grátis'}
            {sub.plan === 'plus' && <span className="text-base font-semibold text-text-dim"> /mês</span>}
          </p>

          {sub.valid && sub.expiresAt ? (
            <div className="mt-4">
              <p className="flex items-center gap-1.5 text-xs text-text-dim mb-2">
                <CalendarClock className="w-4 h-4" />
                {sub.status === 'trial' ? 'Tempo restante do teste gratuito' : 'Tempo restante da assinatura'}
              </p>
              <div className="flex items-stretch gap-2">
                <CountdownBox value={rem.days} label="dias" />
                <CountdownBox value={rem.hours} label="horas" />
                <CountdownBox value={rem.minutes} label="min" />
                <CountdownBox value={rem.seconds} label="seg" />
              </div>
              <p className="text-[11px] text-text-muted mt-2">Válido até {formatDate(sub.expiresAt)}</p>
            </div>
          ) : (
            <div className="flex items-center gap-2 mt-3 text-sm text-text-dim">
              <CalendarClock className="w-4 h-4" />
              <span>
                {sub.status === 'expired'
                  ? `Expirou em ${formatDate(sub.expiresAt)}`
                  : 'Liberação pendente'}
              </span>
            </div>
          )}
        </Card>

        {showPayment ? (
          <div>
            <h3 className="font-bold text-lg mb-2.5">Pagamento</h3>
            <Card variant="default" padding="md" className="flex flex-col items-center gap-4">
              <div className="w-full max-w-[260px]">
                {sub.pix.qrImageUrl ? (
                  <div className="aspect-square w-full rounded-2xl bg-white p-3 flex items-center justify-center">
                    <img
                      src={sub.pix.qrImageUrl}
                      alt="QR Code PIX para pagamento"
                      className="w-full h-full object-contain"
                    />
                  </div>
                ) : (
                  <div className="aspect-square w-full rounded-2xl border-2 border-dashed border-border bg-bg-elev flex flex-col items-center justify-center gap-2 text-text-muted">
                    <QrCode className="w-12 h-12" />
                    <p className="text-xs text-center px-6 leading-snug">
                      QR Code ainda não configurado pelo administrador
                    </p>
                  </div>
                )}
              </div>

              {sub.pix.holder && (
                <p className="text-sm text-text-dim">
                  Recebedor: <span className="text-text font-medium">{sub.pix.holder}</span>
                </p>
              )}

              {sub.pix.key ? (
                <div className="w-full">
                  <p className="text-xs text-text-muted mb-1.5">Chave PIX / código copia e cola</p>
                  <div className="flex items-center gap-2 rounded-2xl bg-bg-elev border border-border px-3 py-2.5">
                    <p className="flex-1 text-sm break-all text-text-dim">{sub.pix.key}</p>
                    <button
                      type="button"
                      onClick={copyKey}
                      className="shrink-0 w-9 h-9 rounded-xl flex items-center justify-center text-primary hover:bg-primary/10"
                      aria-label="Copiar código PIX"
                    >
                      {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-text-dim text-center leading-snug">
                  Assim que o administrador configurar o PIX, o QR Code e o código aparecerão aqui.
                </p>
              )}

              <p className="text-xs text-text-muted text-center leading-relaxed">
                Após o pagamento de {sub.plan === 'plus' ? formatBRL(sub.priceCents) : 'R$ 69,99'}, o administrador
                libera os dias de validade na sua conta.
              </p>
            </Card>
          </div>
        ) : (
          <Card variant="default" padding="md" className="text-center">
            <Gift className="w-9 h-9 mx-auto text-primary mb-2" />
            <h3 className="font-semibold">Período gratuito ativo</h3>
            <p className="text-sm text-text-dim mt-1 leading-snug">
              Você está usando os 30 dias de teste — nenhum pagamento é necessário agora. Ao terminar,
              ative o plano <strong className="text-text">Plus</strong> por {formatBRL(PLUS_PRICE_CENTS)}/mês para continuar.
            </p>
          </Card>
        )}

        <Button variant="secondary" size="lg" fullWidth iconLeft={<RefreshCw className="w-4 h-4" />} onClick={load}>
          Atualizar status
        </Button>
      </div>
    </AppLayout>
  );
};

export default AssinaturaPage;
