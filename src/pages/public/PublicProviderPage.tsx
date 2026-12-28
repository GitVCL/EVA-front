import React, { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import AppLayout from '../../components/AppLayout';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Input from '../../components/Input';
import Badge from '../../components/Badge';
import { useToast } from '../../components/Toast';
import {
  Loader2, Calendar, Clock, User, Phone, Mail, QrCode, Copy, Check, CalendarCheck, AlertTriangle, ArrowLeft, Sparkles, MessageCircle,
} from 'lucide-react';
import { createAppointmentApi, getPublicProviderApi } from '../../api/backend';
import type { PublicProvider } from '../../types';
import { formatDateBR, formatWeekday } from '../../utils/date';
import { formatBRL } from '../../utils/currency';
import { formatPhone, whatsappNumber } from '../../utils/phone';

type Step = 'list' | 'form' | 'done';

const PublicProviderPage: React.FC = () => {
  const { slug = '' } = useParams();
  const [provider, setProvider] = useState<PublicProvider | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [step, setStep] = useState<Step>('list');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [providerWhatsApp, setProviderWhatsApp] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', phone: '', email: '' });
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  const { showToast } = useToast();

  const load = async () => {
    setLoading(true);
    const res = await getPublicProviderApi(slug);
    if (res.ok && res.data) {
      setProvider(res.data);
      setNotFound(false);
    } else {
      setNotFound(true);
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, [slug]);

  const selected = useMemo(
    () => provider?.schedules.find((s) => s.id === selectedId) || null,
    [provider, selectedId],
  );

  const grouped = useMemo(() => {
    const g: Record<string, PublicProvider['schedules']> = {};
    for (const s of provider?.schedules || []) {
      const k = s.date.slice(0, 10);
      if (!g[k]) g[k] = [];
      g[k].push(s);
    }
    return { keys: Object.keys(g).sort(), g };
  }, [provider]);

  const startBooking = (id: number) => {
    setSelectedId(id);
    setStep('form');
  };

  const submit = async () => {
    if (!selected) return;
    if (!form.name.trim()) { showToast('Informe seu nome', 'error'); return; }
    if (!form.phone.trim()) { showToast('Informe seu telefone', 'error'); return; }
    setSubmitting(true);
    const res = await createAppointmentApi({
      scheduleId: selected.id,
      student: {
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim() || null,
      },
    });
    setSubmitting(false);
    if (!res.ok) {
      showToast(res.error || 'Não foi possível solicitar o agendamento', 'error');
      return;
    }
    setProviderWhatsApp(whatsappNumber(res.data?.provider?.phone));
    setStep('done');
  };

  const sendWhatsApp = () => {
    if (!selected || !providerWhatsApp) return;
    const text = encodeURIComponent(
      `Olá! Sou ${form.name.trim()}. Acabei de pedir um horário para ${selected.className}, dia ${formatDateBR(selected.date)} às ${selected.startTime}.`
    );
    window.open(`https://wa.me/${providerWhatsApp}?text=${text}`, '_blank');
  };

  const copyPix = async () => {
    if (!provider?.pixKey) return;
    try {
      await navigator.clipboard.writeText(provider.pixKey);
      setCopied(true);
      showToast('Chave PIX copiada', 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Não foi possível copiar', 'error');
    }
  };

  if (loading) {
    return (
      <AppLayout variant="full" title="Agendamento">
        <div className="min-h-[70dvh] flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </AppLayout>
    );
  }

  if (notFound || !provider) {
    return (
      <AppLayout variant="full" title="Agendamento">
        <div className="px-4 py-12">
          <Card padding="lg" className="text-center">
            <AlertTriangle className="w-10 h-10 mx-auto text-warning mb-2" />
            <h3 className="font-semibold">Página não encontrada</h3>
            <p className="text-sm text-text-dim mt-1">O link acessado não existe ou foi alterado.</p>
          </Card>
        </div>
      </AppLayout>
    );
  }

  const pixBlock = (
    <Card variant="default" padding="md" className="flex flex-col items-center gap-3">
      <h3 className="font-bold text-base">Pague com PIX para confirmar</h3>
      <div className="w-full max-w-[240px]">
        {provider.pixQrImageUrl ? (
          <div className="aspect-square w-full rounded-2xl bg-white p-3 flex items-center justify-center">
            <img src={provider.pixQrImageUrl} alt="QR Code PIX" className="w-full h-full object-contain" />
          </div>
        ) : (
          <div className="aspect-square w-full rounded-2xl border-2 border-dashed border-border bg-bg-elev flex flex-col items-center justify-center gap-2 text-text-muted">
            <QrCode className="w-10 h-10" />
            <p className="text-xs text-center px-6 leading-snug">QR Code não informado</p>
          </div>
        )}
      </div>
      {provider.pixHolder && (
        <p className="text-sm text-text-dim">
          Recebedor: <span className="text-text font-medium">{provider.pixHolder}</span>
        </p>
      )}
      {provider.pixKey ? (
        <div className="w-full">
          <p className="text-xs text-text-muted mb-1.5">Chave PIX</p>
          <div className="flex items-center gap-2 rounded-2xl bg-bg-elev border border-border px-3 py-2.5">
            <p className="flex-1 text-sm break-all text-text-dim">{provider.pixKey}</p>
            <button
              type="button"
              onClick={copyPix}
              className="shrink-0 w-9 h-9 rounded-xl flex items-center justify-center text-primary hover:bg-primary/10"
              aria-label="Copiar chave PIX"
            >
              {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
            </button>
          </div>
        </div>
      ) : (
        <p className="text-sm text-text-dim text-center leading-snug">
          O profissional ainda não cadastrou a chave PIX. Combine o pagamento diretamente com ele.
        </p>
      )}
    </Card>
  );

  return (
    <AppLayout variant="full" title={provider.name}>
      <div className="w-full px-4 pt-4 pb-10 flex flex-col gap-4">
        {step === 'list' && (
          <>
            <Card variant="elevated" padding="lg" className="relative overflow-hidden">
              <div className="absolute -top-12 -right-12 w-40 h-40 bg-primary/10 rounded-full blur-3xl" />
              <div className="relative">
                <Badge variant="primary"><Sparkles className="w-3.5 h-3.5" /> Agendamento online</Badge>
                <h1 className="mt-3 text-2xl font-black tracking-tight leading-tight">{provider.name}</h1>
                <p className="mt-1.5 text-sm text-text-dim leading-relaxed">
                  Escolha um horário disponível abaixo e solicite seu agendamento.
                </p>
              </div>
            </Card>

            {provider.classes.length > 0 && (
              <div>
                <h2 className="font-bold text-lg mb-2.5">Serviços</h2>
                <div className="flex flex-col gap-2">
                  {provider.classes.map((c) => (
                    <Card key={c.id} variant="default" padding="md">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="font-bold truncate">{c.name}</h3>
                          {c.description && <p className="text-sm text-text-dim line-clamp-2 mt-0.5">{c.description}</p>}
                          <p className="text-xs text-text-muted mt-1 flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" /> {c.durationMinutes} min
                          </p>
                        </div>
                        {c.priceCents > 0 && (
                          <span className="text-sm font-bold text-primary shrink-0">{formatBRL(c.priceCents)}</span>
                        )}
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            <div>
              <h2 className="font-bold text-lg mb-2.5">Horários disponíveis</h2>
              {grouped.keys.length === 0 ? (
                <Card padding="lg" className="text-center">
                  <Calendar className="w-10 h-10 mx-auto text-text-muted mb-2" />
                  <h3 className="font-semibold">Sem horários disponíveis</h3>
                  <p className="text-sm text-text-dim mt-1">Volte mais tarde ou entre em contato.</p>
                </Card>
              ) : (
                <div className="flex flex-col gap-4">
                  {grouped.keys.map((date) => (
                    <div key={date}>
                      <div className="flex items-center gap-2 mb-2 px-1">
                        <Calendar className="w-4 h-4 text-primary" />
                        <div>
                          <p className="text-xs uppercase tracking-wider font-bold text-primary">{formatWeekday(date)}</p>
                          <p className="text-sm font-semibold -mt-0.5">{formatDateBR(date)}</p>
                        </div>
                      </div>
                      <div className="flex flex-col gap-2">
                        {grouped.g[date]!.map((s) => (
                          <Card key={s.id} variant="default" padding="md">
                            <div className="flex items-center justify-between gap-3">
                              <div className="min-w-0">
                                <p className="font-bold truncate">{s.className}</p>
                                <p className="text-xs text-text-muted mt-1 flex items-center gap-1">
                                  <Clock className="w-3.5 h-3.5" /> {s.startTime} – {s.endTime}
                                </p>
                              </div>
                              <div className="flex flex-col items-end gap-1.5 shrink-0">
                                {s.classPriceCents > 0 && (
                                  <span className="text-sm font-bold text-primary">{formatBRL(s.classPriceCents)}</span>
                                )}
                                <Button size="sm" onClick={() => startBooking(s.id)}>Solicitar</Button>
                              </div>
                            </div>
                          </Card>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {step === 'form' && selected && (
          <>
            <button
              onClick={() => setStep('list')}
              className="self-start flex items-center gap-1 text-sm text-text-dim hover:text-text"
            >
              <ArrowLeft className="w-4 h-4" /> Trocar horário
            </button>

            <Card variant="elevated" padding="md">
              <h2 className="font-bold text-lg">{selected.className}</h2>
              <p className="text-sm text-text-dim mt-1 space-y-0.5">
                {formatWeekday(selected.date)}, {formatDateBR(selected.date)} às {selected.startTime}
              </p>
            </Card>

            <Card variant="default" padding="md" className="flex flex-col gap-3">
              <h3 className="font-bold">Seus dados</h3>
              <Input
                label="Nome"
                placeholder="Seu nome completo"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                iconLeft={<User className="w-5 h-5" />}
              />
              <Input
                label="Telefone / WhatsApp"
                placeholder="(00) 00000-0000"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: formatPhone(e.target.value) })}
                iconLeft={<Phone className="w-5 h-5" />}
                inputMode="tel"
              />
              <Input
                label="E-mail (opcional)"
                placeholder="seu@email.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                iconLeft={<Mail className="w-5 h-5" />}
                inputMode="email"
              />
              <Button size="lg" fullWidth loading={submitting} iconLeft={<CalendarCheck className="w-5 h-5" />} onClick={submit}>
                Solicitar agendamento
              </Button>
            </Card>
          </>
        )}

        {step === 'done' && selected && (
          <>
            <Card variant="elevated" padding="lg" className="text-center">
              <div className="w-14 h-14 rounded-2xl bg-success/10 text-success flex items-center justify-center mx-auto">
                <CalendarCheck className="w-7 h-7" />
              </div>
              <h3 className="font-extrabold text-lg mt-3">Solicitação enviada!</h3>
              <p className="text-sm text-text-dim mt-1.5 leading-snug">
                Seu pedido para <strong className="text-text">{selected.className}</strong> em{' '}
                {formatDateBR(selected.date)} às {selected.startTime} foi registrado.
              </p>
              <p className="text-xs text-text-muted mt-3 leading-relaxed bg-warning/10 border border-warning/25 rounded-2xl px-3 py-2.5 text-warning">
                O agendamento só será confirmado após o pagamento via PIX. Pague usando os dados abaixo.
              </p>
            </Card>

            {pixBlock}

            {providerWhatsApp && (
              <Button variant="secondary" size="lg" fullWidth iconLeft={<MessageCircle className="w-5 h-5" />} onClick={sendWhatsApp}>
                Falar no WhatsApp
              </Button>
            )}
          </>
        )}
      </div>
    </AppLayout>
  );
};

export default PublicProviderPage;
