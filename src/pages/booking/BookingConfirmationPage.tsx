import React from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle2, Hourglass, Calendar, Clock, User, Phone, CalendarPlus, Share2, MessageCircle } from 'lucide-react';
import AppLayout from '../../components/AppLayout';
import Card from '../../components/Card';
import Badge, { statusBadgeVariant, statusLabel } from '../../components/Badge';
import Button from '../../components/Button';
import type { Appointment } from '../../types';
import { formatDateBR, formatWeekday } from '../../utils/date';
import { formatPhone, whatsappNumber } from '../../utils/phone';
import { useToast } from '../../components/Toast';

const Row: React.FC<{ icon: React.ReactNode; label: string; value: string }> = ({ icon, label, value }) => (
  <div className="flex items-center gap-3 py-2.5 first:pt-1 last:pb-1">
    <div className="w-8 h-8 rounded-xl shrink-0 flex items-center justify-center bg-bg-elev text-primary">
      {icon}
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-[11px] text-text-muted uppercase tracking-wider font-semibold">{label}</p>
      <p className="text-sm font-medium truncate">{value}</p>
    </div>
  </div>
);

// O pedido nasce como 'pending': só o profissional confirma, depois de conferir o PIX.
const PEDIDO_ENVIADO = {
  title: 'Solicitação enviada!',
  text: 'Seu horário está guardado, mas ainda não foi confirmado. O profissional confirma depois de conferir o pagamento.',
};
const CONFIRMADO = {
  title: 'Agendamento confirmado!',
  text: 'Seu horário foi reservado. Qualquer atualização entraremos em contato por WhatsApp.',
};

const BookingConfirmationPage: React.FC = () => {
  const loc = useLocation();
  const nav = useNavigate();
  const { showToast } = useToast();
  const appointment = (loc.state as any)?.appointment as Appointment | undefined;

  if (!appointment) return <Navigate to="/agendar" replace />;

  const confirmado = appointment.status === 'confirmed';
  const { title, text: mensagem } = confirmado ? CONFIRMADO : PEDIDO_ENVIADO;
  const Icone = confirmado ? CheckCircle2 : Hourglass;

  const className = appointment?.schedule?.class?.name || appointment?.schedule?.classId || 'Serviço';
  const date = appointment?.schedule?.date;
  const startTime = appointment?.schedule?.startTime;
  const endTime = appointment?.schedule?.endTime;

  const agendarNovamente = () => nav('/agendar', { replace: true });

  const provider = appointment.provider;
  const providerWhatsApp = whatsappNumber(provider?.phone);

  const sendWhatsApp = () => {
    const text = encodeURIComponent(
      `Olá! Sou ${appointment.student?.name}. Acabei de ${confirmado ? 'agendar' : 'pedir um horário para'} ${className}, dia ${date ? formatDateBR(date) : ''} às ${startTime}.`
    );
    window.open(`https://wa.me/${providerWhatsApp}?text=${text}`, '_blank');
  };

  const compartilhar = async () => {
    const url = `${window.location.origin}${provider?.slug ? `/u/${provider.slug}` : '/agendar'}`;
    const quando = `${date ? `, dia ${formatDateBR(date)}` : ''}${startTime ? ` às ${startTime}` : ''}`;
    const resumo = `${confirmado ? 'Agendamento confirmado' : 'Horário solicitado (aguardando confirmação)'}: ${className}${
      provider ? ` com ${provider.name}` : ''
    }${quando}.`;

    if (navigator.share) {
      try {
        await navigator.share({ text: resumo, url });
        return;
      } catch (err) {
        // A pessoa fechou o menu de compartilhar; em outra falha, tenta copiar.
        if ((err as Error)?.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(`${resumo}\n${url}`);
      showToast('Resumo e link copiados!', 'success');
    } catch {
      showToast('Não foi possível copiar', 'error');
    }
  };

  return (
    <AppLayout variant="full" title={confirmado ? 'Agendamento confirmado' : 'Solicitação enviada'}>
      <div className="w-full max-w-[520px] mx-auto px-4 pt-6 pb-10 flex flex-col items-center">
        <div className="relative mt-2 mb-5">
          <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full scale-125" />
          <div className="relative w-20 h-20 rounded-full bg-primary text-bg flex items-center justify-center shadow-2xl shadow-primary/30">
            <Icone className="w-11 h-11 stroke-[2.2px]" />
          </div>
        </div>

        <h1 className="text-2xl font-extrabold tracking-tight text-center">{title}</h1>
        <p className="text-text-dim text-center mt-1.5 max-w-[85%]">
          {mensagem}
        </p>

        <Badge variant={statusBadgeVariant[appointment.status] ?? 'neutral'} className="mt-4">
          <Icone className="w-3.5 h-3.5" /> {confirmado ? statusLabel.confirmed : 'Aguardando confirmação'}
        </Badge>

        <Card variant="elevated" padding="md" className="mt-5 w-full">
          <div className="divide-y divide-border/60 -my-1">
            <Row icon={<Calendar className="w-4 h-4" />} label="Serviço" value={String(className)} />
            <Row
              icon={<Calendar className="w-4 h-4" />}
              label="Data"
              value={date ? `${formatWeekday(date).replace(/^\w/, c => c.toUpperCase())}, ${formatDateBR(date)}` : '—'}
            />
            <Row
              icon={<Clock className="w-4 h-4" />}
              label="Horário"
              value={startTime ? `${startTime}${endTime ? ` às ${endTime}` : ''}` : '—'}
            />
            <Row icon={<User className="w-4 h-4" />} label="Cliente" value={appointment?.student?.name || '—'} />
            <Row
              icon={<Phone className="w-4 h-4" />}
              label="WhatsApp"
              value={appointment?.student?.phone ? formatPhone(appointment.student.phone) : '—'}
            />
          </div>
        </Card>

        <div className="w-full flex flex-col gap-2.5 mt-6">
          <Button size="xl" fullWidth iconLeft={<CalendarPlus className="w-5 h-5" />} onClick={agendarNovamente}>
            Agendar outro serviço
          </Button>
          <div className={`grid gap-2 ${providerWhatsApp ? 'grid-cols-2' : 'grid-cols-1'}`}>
            {providerWhatsApp && (
              <Button variant="secondary" size="lg" iconLeft={<MessageCircle className="w-5 h-5" />} onClick={sendWhatsApp}>
                WhatsApp
              </Button>
            )}
            <Button
              variant="secondary"
              size="lg"
              iconLeft={<Share2 className="w-5 h-5" />}
              onClick={compartilhar}
            >
              Compartilhar
            </Button>
          </div>
          <Button variant="ghost" onClick={() => nav('/')}>
            Voltar para o início
          </Button>
        </div>
      </div>
    </AppLayout>
  );
};

export default BookingConfirmationPage;
