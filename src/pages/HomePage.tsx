import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import Badge from '../components/Badge';
import Card from '../components/Card';
import { Simbolo } from '../components/Marca';
import { useToast } from '../components/Toast';
import { useAuth } from '../contexts/AuthContext';
import { isIOS, useInstallPrompt } from '../hooks/useInstallPrompt';
import {
  Layers,
  Handshake,
  UserCog,
  CalendarCheck,
  Clock,
  BellRing,
  ArrowRight,
  Sparkles,
  Link2,
  Download,
} from 'lucide-react';

const Feature: React.FC<{ icon: React.ReactNode; title: string; desc: string }> = ({ icon, title, desc }) => (
  <div className="flex gap-3 p-3 rounded-2xl bg-bg-elev/40 border border-border/50">
    <div className="w-10 h-10 rounded-xl shrink-0 flex items-center justify-center bg-primary/10 text-primary">
      {icon}
    </div>
    <div className="flex-1 min-w-0">
      <p className="font-semibold text-sm">{title}</p>
      <p className="text-xs text-text-dim mt-0.5 leading-snug">{desc}</p>
    </div>
  </div>
);

const desktopFeatures = [
  { icon: <Layers className="w-5 h-5" />, title: 'Serviços e horários', desc: 'Monte seu catálogo de serviços e defina os horários disponíveis.' },
  { icon: <CalendarCheck className="w-5 h-5" />, title: 'Agendamento online', desc: 'O cliente escolhe o serviço, a data e a hora, sem instalar nada.' },
  { icon: <BellRing className="w-5 h-5" />, title: 'Avisos e confirmação', desc: 'Receba um e-mail quando alguém solicitar e confirme com 1 toque.' },
  { icon: <Link2 className="w-5 h-5" />, title: 'Link próprio', desc: 'Compartilhe seu link e registre suas chaves PIX para receber.' },
];

const HomePage: React.FC = () => {
  const nav = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();
  const { canInstall, installed, promptInstall } = useInstallPrompt();

  const handleDownload = async () => {
    if (installed) {
      showToast('O app já está instalado neste dispositivo.', 'info');
      return;
    }
    if (canInstall) {
      const outcome = await promptInstall();
      if (outcome === 'accepted') showToast('App instalado! Veja o ícone na tela inicial.', 'success');
      else if (outcome === 'dismissed') showToast('Instalação cancelada.', 'info');
      return;
    }
    if (isIOS()) {
      showToast('No iPhone/iPad: toque em Compartilhar e depois em "Adicionar à Tela de Início".', 'info');
      return;
    }
    showToast('Abra no celular (Chrome) e toque em "Instalar app" no menu do navegador.', 'info');
  };

  // Quem já está logado vai direto para a sua área.
  useEffect(() => {
    if (!user) return;
    if (user.role === 'colaborador' || user.role === 'super') nav('/colaborador', { replace: true });
    else if (user.role === 'user') nav('/dashboard', { replace: true });
    else if (user.role === 'admin') nav('/dashboard', { replace: true });
  }, [user, nav]);

  return (
    <div className="min-h-[100dvh] w-full flex flex-col bg-bg text-text">
      <div className="w-full max-w-[520px] mx-auto px-5 flex flex-col flex-1 safe-top safe-bottom lg:hidden">
        {/* Marca */}
        <div className="flex items-center gap-2 pt-8 pb-6">
          <Simbolo />
          <div className="flex flex-col leading-tight">
            <span className="font-bold text-base tracking-tight">Agendapp</span>
            <span className="text-[11px] text-text-muted -mt-0.5">Agendamento online</span>
          </div>
        </div>

        {/* Baixar app */}
        <Button
          variant="outline"
          size="lg"
          fullWidth
          className="mb-5"
          iconLeft={<Download className="w-5 h-5" />}
          onClick={handleDownload}
        >
          Baixar app
        </Button>

        {/* Apresentação */}
        <div className="relative overflow-hidden rounded-2xl border border-border-light bg-bg-elev shadow-xl shadow-black/40 p-5">
          <div className="absolute -top-12 -right-12 w-40 h-40 bg-primary/10 rounded-full blur-3xl" />
          <div className="relative">
            <Badge variant="primary">
              <Sparkles className="w-3.5 h-3.5" /> Sistema de agendamento
            </Badge>
            <h1 className="mt-3 text-3xl font-black tracking-tight leading-[1.1]">
              Agende, organize e receba — em <span className="text-primary">um só lugar</span>.
            </h1>
            <p className="mt-2 text-sm text-text-dim leading-relaxed">
              Cadastre seus serviços, disponibilize horários e receba seus clientes por um link
              próprio. Você acompanha cada agendamento e recebe aviso quando alguém solicita.
            </p>
          </div>
        </div>

        {/* Recursos */}
        <div className="mt-5">
          <h2 className="font-bold text-sm text-text-dim uppercase tracking-wider mb-2.5">O que dá pra fazer</h2>
          <div className="flex flex-col gap-2">
            <Feature
              icon={<Layers className="w-5 h-5" />}
              title="Serviços e horários"
              desc="Monte seu catálogo de serviços e defina os horários disponíveis."
            />
            <Feature
              icon={<CalendarCheck className="w-5 h-5" />}
              title="Agendamento online"
              desc="Seu cliente escolhe o serviço, a data e a hora, sem precisar baixar nada."
            />
            <Feature
              icon={<BellRing className="w-5 h-5" />}
              title="Avisos e confirmação"
              desc="Receba um e-mail quando alguém solicitar e confirme o agendamento com 1 toque."
            />
            <Feature
              icon={<Link2 className="w-5 h-5" />}
              title="Link próprio"
              desc="Compartilhe seu link e registre suas chaves PIX para receber os pagamentos."
            />
          </div>
        </div>

        {/* Acessar */}
        <div className="mt-6">
          <h2 className="font-bold text-lg mb-1">Acessar o sistema</h2>
          <p className="text-sm text-text-dim mb-3">Entre com o tipo de conta que você usa.</p>

          <Card variant="elevated" padding="md" className="flex flex-col gap-2">
            <Button
              size="xl"
              fullWidth
              onClick={() => nav('/login')}
              iconLeft={<UserCog className="w-5 h-5" />}
              iconRight={<ArrowRight className="w-5 h-5" />}
            >
              Entrar como usuário
            </Button>
            <p className="text-[11px] text-text-muted text-center -mt-0.5">
              Para quem cadastra serviços, horários e recebe os agendamentos.
            </p>

            <Button
              size="lg"
              fullWidth
              variant="secondary"
              className="mt-1"
              onClick={() => nav('/colaborador/login')}
              iconLeft={<Handshake className="w-5 h-5" />}
            >
              Entrar como colaborador
            </Button>
            <p className="text-[11px] text-text-muted text-center -mt-0.5">
              Para quem cria e gerencia as contas dos usuários.
            </p>
          </Card>
        </div>

        {/* Rodapé */}
        <div className="mt-auto pt-6 pb-6 flex items-center justify-center gap-1.5 text-[11px] text-text-muted">
          <Clock className="w-3.5 h-3.5" />
          É cliente? Acesse pelo link enviado pelo usuário.
        </div>
      </div>

      {/* ===== Visual desktop — página comercial minimalista ===== */}
      <div className="hidden lg:flex flex-col flex-1 w-full">
        {/* Navbar */}
        <header className="sticky top-0 z-30 w-full border-b border-border/60 bg-bg/80 backdrop-blur-xl">
          <div className="mx-auto flex h-16 w-full max-w-[1180px] items-center justify-between px-6">
            <div className="flex items-center gap-2.5">
              <Simbolo />
              <div className="flex flex-col leading-tight">
                <span className="font-bold text-base tracking-tight">Agendapp</span>
                <span className="text-[11px] text-text-muted -mt-0.5">Agendamento online</span>
              </div>
            </div>
            <nav className="flex items-center gap-2">
              <Button variant="ghost" size="md" onClick={() => nav('/colaborador/login')}>
                Sou colaborador
              </Button>
              <Button variant="primary" size="md" onClick={() => nav('/login')} iconRight={<ArrowRight className="w-4 h-4" />}>
                Entrar
              </Button>
            </nav>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1180px] flex-1 px-6">
          {/* Hero */}
          <section className="grid grid-cols-2 items-center gap-16 pt-20 pb-24">
            <div>
              <Badge variant="primary">
                <Sparkles className="w-3.5 h-3.5" /> Sistema de agendamento
              </Badge>
              <h1 className="mt-5 text-[3.25rem] font-black leading-[1.05] tracking-tight">
                Agende, organize e receba — <span className="text-primary">em um só lugar</span>.
              </h1>
              <p className="mt-5 max-w-[520px] text-lg leading-relaxed text-text-dim">
                Cadastre seus serviços, disponibilize horários e receba seus clientes
                por um link próprio. Você acompanha cada agendamento e é avisado quando
                alguém solicita.
              </p>
              <div className="mt-8 flex items-center gap-3">
                <Button size="xl" onClick={() => nav('/login')} iconRight={<ArrowRight className="w-5 h-5" />}>
                  Entrar como usuário
                </Button>
                <Button size="xl" variant="outline" onClick={() => nav('/colaborador/login')} iconLeft={<Handshake className="w-5 h-5" />}>
                  Colaborador
                </Button>
              </div>
              <div className="mt-6 flex items-center gap-2 text-xs text-text-muted">
                <Download className="w-3.5 h-3.5" />
                <span>Sem instalar. Seus clientes acessam direto pelo link.</span>
              </div>
            </div>

            {/* Preview */}
            <div className="relative">
              <div className="absolute -inset-8 rounded-full bg-primary/5 blur-3xl" />
              <div className="relative ml-auto w-full max-w-[430px] rounded-3xl border border-border-light bg-bg-elev p-6 shadow-2xl shadow-black/50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Clock className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold">Unha completa</p>
                      <p className="text-xs text-text-muted">Terça-feira • 15/12</p>
                    </div>
                  </div>
                  <span className="font-bold text-primary">09:00</span>
                </div>
                <div className="mt-5 flex items-center justify-between rounded-2xl border border-border bg-bg px-4 py-3">
                  <span className="text-sm text-text-dim">6 vagas disponíveis</span>
                  <span className="rounded-full bg-primary/15 px-3 py-1 text-xs font-semibold text-primary">
                    Solicitar
                  </span>
                </div>
                <div className="mt-4 flex items-center gap-2 rounded-2xl border border-success/20 bg-success/10 px-4 py-3 text-xs text-success">
                  <BellRing className="w-4 h-4" /> Agendamento confirmado com 1 toque
                </div>
              </div>
            </div>
          </section>

          {/* Recursos */}
          <section className="pb-24">
            <h2 className="text-2xl font-bold tracking-tight">O que dá pra fazer</h2>
            <p className="mt-1 text-sm text-text-muted">Tudo o que você precisa para organizar seus atendimentos.</p>
            <div className="mt-8 grid grid-cols-4 gap-4">
              {desktopFeatures.map((f) => (
                <Card key={f.title} variant="default" padding="lg" className="flex flex-col gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    {f.icon}
                  </div>
                  <p className="font-semibold">{f.title}</p>
                  <p className="text-sm leading-snug text-text-dim">{f.desc}</p>
                </Card>
              ))}
            </div>
          </section>

          {/* Acesso */}
          <section className="grid grid-cols-2 gap-6 pb-24">
            <Card variant="elevated" padding="lg" className="flex flex-col">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <UserCog className="w-6 h-6" />
              </div>
              <h3 className="mt-4 text-xl font-bold">Para o usuário</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-text-dim">
                Cadastre serviços, defina horários e receba os agendamentos pelo seu link próprio.
              </p>
              <Button size="lg" fullWidth className="mt-6" onClick={() => nav('/login')} iconRight={<ArrowRight className="w-4 h-4" />}>
                Entrar como usuário
              </Button>
            </Card>
            <Card variant="default" padding="lg" className="flex flex-col">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-bg-elev text-primary">
                <Handshake className="w-6 h-6" />
              </div>
              <h3 className="mt-4 text-xl font-bold">Para o colaborador</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-text-dim">
                Crie e gerencie as contas dos usuários e acompanhe a operação.
              </p>
              <Button size="lg" variant="secondary" fullWidth className="mt-6" onClick={() => nav('/colaborador/login')}>
                Entrar como colaborador
              </Button>
            </Card>
          </section>
        </main>

        <footer className="border-t border-border/60">
          <div className="mx-auto flex w-full max-w-[1180px] items-center justify-between px-6 py-6 text-xs text-text-muted">
            <span>Agendapp • Agendamento online</span>
            <span>É cliente? Acesse pelo link enviado pelo usuário.</span>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default HomePage;
