import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import Badge from '../components/Badge';
import Card from '../components/Card';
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
    else if (user.role === 'user') nav('/assinatura', { replace: true });
    else if (user.role === 'admin') nav('/dashboard', { replace: true });
  }, [user, nav]);

  return (
    <div className="min-h-[100dvh] w-full flex flex-col bg-bg text-text">
      <div className="w-full max-w-[520px] mx-auto px-5 flex flex-col flex-1 safe-top safe-bottom">
        {/* Marca */}
        <div className="flex items-center gap-2 pt-8 pb-6">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center font-black text-bg text-lg shadow-lg shadow-primary/20">
            A
          </div>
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
    </div>
  );
};

export default HomePage;
