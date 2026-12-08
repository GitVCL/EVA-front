import React, { useEffect, useState } from 'react';
import AppLayout from '../../components/AppLayout';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Input from '../../components/Input';
import Badge from '../../components/Badge';
import { useToast } from '../../components/Toast';
import {
  Loader2, Crown, Clock, CalendarPlus, QrCode, Save, ChevronDown, Check, Users, ShieldCheck,
} from 'lucide-react';
import { listSubscriptionsApi, extendSubscriptionApi, getPixConfigApi, updatePixConfigApi } from '../../api/auth';
import type { AdminSubscription, PixConfig } from '../../types';
import { planLabel, statusLabel, statusVariant, formatDate } from '../../utils/subscription';

const DAY_PRESETS = [30, 90, 365];

const SubscriptionsPage: React.FC = () => {
  const [subs, setSubs] = useState<AdminSubscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [pix, setPix] = useState<PixConfig>({ key: '', holder: '', qrImageUrl: '' });
  const [showPix, setShowPix] = useState(false);
  const [savingPix, setSavingPix] = useState(false);
  const [openId, setOpenId] = useState<number | null>(null);
  const [customDays, setCustomDays] = useState<Record<number, string>>({});
  const [extendingId, setExtendingId] = useState<number | null>(null);
  const { showToast } = useToast();

  const load = async () => {
    setLoading(true);
    const [s, p] = await Promise.all([listSubscriptionsApi(), getPixConfigApi()]);
    if (s.ok && s.data) setSubs(s.data);
    if (p.ok && p.data) setPix(p.data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const extend = async (id: number, days: number) => {
    if (!Number.isFinite(days) || days <= 0) { showToast('Informe uma quantidade de dias válida', 'error'); return; }
    setExtendingId(id);
    const res = await extendSubscriptionApi(id, days);
    setExtendingId(null);
    if (!res.ok) { showToast(res.error || 'Erro ao liberar dias', 'error'); return; }
    showToast(`${days} dia(s) liberado(s) para ${res.data?.name}`, 'success');
    setOpenId(null);
    setCustomDays((prev) => ({ ...prev, [id]: '' }));
    await load();
  };

  const savePix = async () => {
    setSavingPix(true);
    const res = await updatePixConfigApi(pix);
    setSavingPix(false);
    if (!res.ok) { showToast(res.error || 'Erro ao salvar PIX', 'error'); return; }
    showToast('Dados do PIX salvos', 'success');
  };

  const validCount = subs.filter((s) => s.status === 'trial' || s.status === 'active').length;

  return (
    <AppLayout variant="admin" title="Assinaturas" showBack>
      <div className="w-full px-4 pt-4 pb-4 flex flex-col gap-4">
        <div>
          <h2 className="text-xl font-bold">Gestão de assinaturas</h2>
          <p className="text-text-dim text-sm mt-0.5">Libere dias de validade das contas de cliente</p>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <Card variant="default" padding="sm" className="text-center">
            <Users className="w-5 h-5 mx-auto text-text-muted" />
            <p className="text-lg font-extrabold mt-1 leading-none">{subs.length}</p>
            <p className="text-[10px] text-text-muted uppercase tracking-wider font-semibold mt-0.5">Contas</p>
          </Card>
          <Card variant="default" padding="sm" className="text-center">
            <ShieldCheck className="w-5 h-5 mx-auto text-success" />
            <p className="text-lg font-extrabold mt-1 leading-none">{validCount}</p>
            <p className="text-[10px] text-text-muted uppercase tracking-wider font-semibold mt-0.5">Válidas</p>
          </Card>
          <Card variant="default" padding="sm" className="text-center">
            <CalendarPlus className="w-5 h-5 mx-auto text-primary" />
            <p className="text-lg font-extrabold mt-1 leading-none">{subs.length - validCount}</p>
            <p className="text-[10px] text-text-muted uppercase tracking-wider font-semibold mt-0.5">Liberar</p>
          </Card>
        </div>

        <Card variant="elevated" padding="md">
          <button
            type="button"
            onClick={() => setShowPix((v) => !v)}
            className="w-full flex items-center justify-between gap-2"
          >
            <span className="flex items-center gap-2 font-semibold">
              <QrCode className="w-5 h-5 text-primary" />
              PIX de pagamento
            </span>
            <ChevronDown className={`w-5 h-5 text-text-muted transition-transform ${showPix ? 'rotate-180' : ''}`} />
          </button>

          {showPix && (
            <div className="flex flex-col gap-3 mt-3">
              <Input
                label="Chave PIX / código copia e cola"
                name="pixKey"
                placeholder="ex.: pix@agendapp.com"
                value={pix.key}
                onChange={(e) => setPix({ ...pix, key: e.target.value })}
              />
              <Input
                label="Nome do recebedor"
                name="pixHolder"
                placeholder="ex.: Agendapp Pagamentos"
                value={pix.holder}
                onChange={(e) => setPix({ ...pix, holder: e.target.value })}
              />
              <Input
                label="URL da imagem do QR Code"
                name="pixQr"
                placeholder="https://..."
                value={pix.qrImageUrl}
                onChange={(e) => setPix({ ...pix, qrImageUrl: e.target.value })}
              />
              <Button
                size="lg"
                fullWidth
                loading={savingPix}
                iconLeft={<Save className="w-4 h-4" />}
                onClick={savePix}
              >
                Salvar PIX
              </Button>
            </div>
          )}
        </Card>

        {loading ? (
          <div className="py-10 flex items-center justify-center">
            <Loader2 className="w-7 h-7 animate-spin text-primary" />
          </div>
        ) : subs.length === 0 ? (
          <Card padding="lg" className="text-center">
            <Users className="w-10 h-10 mx-auto text-text-muted mb-2" />
            <h3 className="font-semibold">Nenhuma conta de cliente</h3>
            <p className="text-text-dim text-sm mt-1">As contas criadas pelos colaboradores aparecem aqui.</p>
          </Card>
        ) : (
          <div className="flex flex-col gap-3">
            {subs.map((s) => {
              const isOpen = openId === s.id;
              return (
                <Card key={s.id} variant="default" padding="md">
                  <div className="flex items-start gap-3">
                    <div className={`w-11 h-11 rounded-2xl shrink-0 flex items-center justify-center font-bold
                      ${s.status === 'active' ? 'bg-primary/10 text-primary' : 'bg-bg-elev text-text-muted'}`}>
                      {s.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <h3 className="font-semibold text-base leading-tight truncate">{s.name}</h3>
                        <Badge variant={statusVariant[s.status]} size="sm">{statusLabel[s.status]}</Badge>
                      </div>
                      <p className="text-sm text-text-dim mt-0.5 truncate">{s.email}</p>
                      <div className="flex items-center gap-3 mt-2 text-xs text-text-muted flex-wrap">
                        <span className="flex items-center gap-1">
                          {s.plan === 'plus' ? <Crown className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                          {planLabel[s.plan]}
                        </span>
                        <span className="flex items-center gap-1">
                          <CalendarPlus className="w-3.5 h-3.5" />
                          {s.daysRemaining > 0 ? `${s.daysRemaining} dia(s)` : `até ${formatDate(s.expiresAt)}`}
                        </span>
                      </div>
                      <p className="text-xs text-text-muted mt-1">
                        Colaborador: {s.colaborador?.name ?? '—'}
                      </p>

                      <button
                        type="button"
                        onClick={() => setOpenId(isOpen ? null : s.id)}
                        className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-primary"
                      >
                        <CalendarPlus className="w-4 h-4" />
                        Adicionar dias
                        <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                      </button>

                      {isOpen && (
                        <div className="mt-2.5 flex flex-col gap-2 rounded-2xl bg-bg-elev/60 border border-border/60 p-3">
                          <div className="flex flex-wrap gap-2">
                            {DAY_PRESETS.map((d) => (
                              <button
                                key={d}
                                type="button"
                                disabled={extendingId === s.id}
                                onClick={() => extend(s.id, d)}
                                className="px-3 h-9 rounded-xl text-sm font-semibold bg-primary/10 text-primary border border-primary/25 hover:bg-primary/20 disabled:opacity-50"
                              >
                                +{d} dias
                              </button>
                            ))}
                          </div>
                          <div className="flex items-end gap-2">
                            <div className="flex-1">
                              <Input
                                label="Personalizado"
                                name={`days-${s.id}`}
                                inputMode="numeric"
                                placeholder="ex.: 15"
                                value={customDays[s.id] ?? ''}
                                onChange={(e) => setCustomDays((prev) => ({ ...prev, [s.id]: e.target.value.replace(/\D/g, '') }))}
                              />
                            </div>
                            <Button
                              size="lg"
                              loading={extendingId === s.id}
                              iconLeft={<Check className="w-4 h-4" />}
                              onClick={() => extend(s.id, Number(customDays[s.id]))}
                            >
                              Liberar
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default SubscriptionsPage;
