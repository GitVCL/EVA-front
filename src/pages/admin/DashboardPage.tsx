import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarPlus, Clock } from 'lucide-react';
import AppLayout from '../../components/AppLayout';
import Badge, { statusBadgeVariant, statusLabel } from '../../components/Badge';
import { atalhosDe } from '../../components/BottomNav';
import { Calendario } from '../../components/Marca';
import { listAppointmentsApi, listAvailableSchedulesApi } from '../../api/backend';
import { getSubscriptionApi } from '../../api/auth';
import type { Appointment, Schedule, SubscriptionInfo } from '../../types';
import { dateToISO, formatDateBR, formatWeekday, todayISO, WEEKDAYS } from '../../utils/date';
import { useAuth } from '../../contexts/AuthContext';

const diaDe = (a: Appointment) => a.schedule?.date?.slice(0, 10) || '';
const horaDe = (a: Appointment) => a.schedule?.startTime || '';
const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

/** Os 7 dias da semana atual, de segunda a domingo. */
function semanaAtual(): Date[] {
  const hoje = new Date();
  const segunda = hoje.getDate() - ((hoje.getDay() + 6) % 7);
  return Array.from({ length: 7 }, (_, i) => new Date(hoje.getFullYear(), hoje.getMonth(), segunda + i));
}

const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const prestador = user?.role === 'user';
  const [agendamentos, setAgendamentos] = useState<Appointment[]>([]);
  const [livres, setLivres] = useState<Schedule[] | null>(null);
  const [assinatura, setAssinatura] = useState<SubscriptionInfo | null>(null);
  const [estado, setEstado] = useState<'carregando' | 'erro' | 'pronto'>('carregando');

  const carregar = useCallback(async () => {
    setEstado('carregando');
    const [apt, sched, sub] = await Promise.all([
      listAppointmentsApi(),
      listAvailableSchedulesApi(),
      prestador ? getSubscriptionApi() : null,
    ]);
    setAgendamentos((apt.ok && apt.data) || []);
    setLivres((sched.ok && sched.data) || null);
    setAssinatura((sub?.ok && sub.data) || null);
    setEstado(apt.ok ? 'pronto' : 'erro');
  }, [prestador]);
  useEffect(() => { carregar(); }, [carregar]);

  const hoje = todayISO();
  const agora = new Date().toTimeString().slice(0, 5);
  const pronto = estado === 'pronto';
  const valor = (n: number) => (pronto ? n : '–');

  const ativos = agendamentos.filter((a) => a.status !== 'cancelled');
  const deHoje = ativos.filter((a) => diaDe(a) === hoje);
  const proximos = ativos
    .filter((a) => a.status === 'pending' || a.status === 'confirmed')
    .filter((a) => diaDe(a) > hoje || (diaDe(a) === hoje && horaDe(a) >= agora))
    .sort((a, b) => (diaDe(a) + horaDe(a)).localeCompare(diaDe(b) + horaDe(b)));
  const proximo = proximos[0];
  const aConfirmar = proximos.filter((a) => a.status === 'pending').length;
  const vagasHoje = livres
    ?.filter((s) => s.date.slice(0, 10) === hoje && s.startTime >= agora)
    .reduce((soma, s) => soma + Math.max(0, s.capacity - (s.booked || 0)), 0);

  const quando = (a: Appointment) => (diaDe(a) === hoje ? `às ${horaDe(a)}` : `${formatDateBR(diaDe(a)).slice(0, 5)} às ${horaDe(a)}`);
  const resumo = estado === 'carregando' ? 'Carregando sua agenda'
    : estado === 'erro' ? 'Agenda fora do ar'
    : proximo ? `Próximo ${quando(proximo)}, com ${proximo.student?.name?.split(' ')[0] || 'cliente'}`
    : 'Nenhum horário marcado daqui para a frente';

  const avisoAssinatura = assinatura && (!assinatura.valid
    ? 'Sua assinatura não está ativa.'
    : assinatura.daysRemaining <= 5 ? `Sua assinatura vence em ${plural(assinatura.daysRemaining, 'dia', 'dias')}.` : '');

  return (
    <AppLayout variant="admin" showLogout wide>
      <div className="ag-inicio">
        <section className="ag-topo">
          <div className="ag-topo-texto">
            <p>Olá, {user?.name?.split(' ')[0] || 'Admin'}</p>
            <h1><small>Agenda de hoje</small>{pronto ? plural(deHoje.length, 'horário', 'horários') : '–'}</h1>
            <p>{resumo}</p>
          </div>
          <Calendario />
          <Link to="/agendar" className="ag-acao"><CalendarPlus size={22} />Novo agendamento</Link>
        </section>

        {estado === 'erro' && (
          <div className="ag-aviso" role="alert">
            Não deu para carregar seus agendamentos.
            <button type="button" onClick={carregar}>Tentar de novo</button>
          </div>
        )}
        {avisoAssinatura && (
          <div className="ag-aviso">{avisoAssinatura}<Link to="/assinatura">Ver assinatura</Link></div>
        )}

        <nav className="ag-atalhos" aria-label="Atalhos">
          {atalhosDe(prestador ? 'user' : 'admin').map(({ to, label, Icon }) => (
            <Link key={to} to={to}><i><Icon size={27} /></i>{label}</Link>
          ))}
        </nav>

        <dl className="ag-numeros">
          <div><dt>Confirmados hoje</dt><dd>{valor(deHoje.filter((a) => a.status === 'confirmed').length)}</dd></div>
          <div><dt>A confirmar</dt><dd>{valor(aConfirmar)}</dd></div>
          <div><dt>Vagas hoje</dt><dd>{vagasHoje ?? '–'}</dd></div>
        </dl>

        <div className="ag-blocos">
          <section className="ag-cartao">
            <h2>Próximos horários</h2>
            {!pronto ? (
              <p className="ag-vazio">{estado === 'erro' ? 'Sem dados no momento.' : 'Carregando...'}</p>
            ) : proximos.length === 0 ? (
              <p className="ag-vazio">Quando um cliente marcar, aparece aqui.</p>
            ) : (
              <ul className="ag-lista">
                {proximos.slice(0, 5).map((a) => (
                  <li key={a.id}>
                    <i><Clock size={21} /></i>
                    <div>
                      <b>{horaDe(a)} · {a.student?.name || 'Cliente'}</b>
                      <small>
                        {diaDe(a) === hoje ? 'Hoje' : `${formatWeekday(diaDe(a))}, ${formatDateBR(diaDe(a)).slice(0, 5)}`}
                        {a.schedule?.class?.name && ` · ${a.schedule.class.name}`}
                      </small>
                    </div>
                    <Badge variant={statusBadgeVariant[a.status] || 'neutral'}>{statusLabel[a.status] || a.status}</Badge>
                  </li>
                ))}
              </ul>
            )}
            <Link to="/agendamentos" className="ag-link">Ver agenda completa <ArrowRight size={18} /></Link>
          </section>

          <section className="ag-cartao">
            <h2>Sua semana</h2>
            <ul className="ag-semana">
              {semanaAtual().map((d) => {
                const iso = dateToISO(d);
                const n = ativos.filter((a) => diaDe(a) === iso).length;
                return (
                  <li key={iso} className={iso === hoje ? 'hoje' : undefined} aria-label={`${formatDateBR(iso)}: ${plural(n, 'agendamento', 'agendamentos')}`}>
                    <small>{WEEKDAYS[d.getDay()]}</small>
                    <b>{d.getDate()}</b>
                    <small>{pronto && n ? n : '–'}</small>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      </div>
    </AppLayout>
  );
};

export default DashboardPage;
