import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, Layers, Handshake } from 'lucide-react';
import Button from '../../components/Button';
import Input from '../../components/Input';
import Badge from '../../components/Badge';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../components/Toast';

const ColaboradorLoginPage: React.FC = () => {
  const { login, logout, loginError, user, loading: authLoading } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const { showToast } = useToast();
  const from = (loc.state as any)?.from || '/colaborador';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user && (user.role === 'colaborador' || user.role === 'super')) {
      nav(from, { replace: true });
    }
  }, [user, nav, from]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      showToast('Preencha e-mail e senha', 'error');
      return;
    }
    setSubmitting(true);
    const logged = await login(email.trim().toLowerCase(), password);
    setSubmitting(false);
    if (!logged) return;

    if (logged.role !== 'colaborador' && logged.role !== 'super') {
      logout();
      showToast('Esta conta não tem acesso à área de colaborador', 'error');
      return;
    }

    showToast('Bem-vindo de volta', 'success');
    setTimeout(() => nav(from, { replace: true }), 300);
  };

  const loading = submitting || authLoading;

  return (
    <div className="min-h-[100dvh] w-full flex flex-col bg-bg">
      <div className="safe-top w-full px-5 pt-8 pb-6 flex flex-col items-center text-center">
        <div className="relative mt-2 mb-4">
          <div className="absolute inset-0 bg-primary/15 blur-2xl rounded-full scale-150" />
          <div className="relative w-16 h-16 rounded-[20px] bg-primary text-bg flex items-center justify-center shadow-2xl shadow-primary/30">
            <Layers className="w-8 h-8" strokeWidth={2.3} />
          </div>
        </div>
        <h1 className="text-3xl font-black tracking-tight">Agendapp</h1>
        <Badge variant="primary" className="mt-2">
          <Handshake className="w-3.5 h-3.5" /> Área do colaborador
        </Badge>
      </div>

      <form
        onSubmit={submit}
        className="w-full max-w-[480px] mx-auto px-5 flex flex-col gap-4 pb-10"
      >
        <div className="flex flex-col gap-1.5 mb-1">
          <h2 className="text-lg font-bold">Entrar</h2>
          <p className="text-sm text-text-dim">Acesse com suas credenciais de colaborador</p>
        </div>

        <Input
          label="E-mail"
          name="email"
          type="email"
          placeholder="voce@email.com"
          inputMode="email"
          iconLeft={<Mail className="w-5 h-5" />}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="username"
        />
        <Input
          label="Senha"
          name="password"
          type={showPass ? 'text' : 'password'}
          placeholder="••••••••"
          iconLeft={<Lock className="w-5 h-5" />}
          iconRight={
            <button
              type="button"
              onClick={() => setShowPass((p) => !p)}
              className="-mr-1 w-9 h-9 flex items-center justify-center text-text-muted hover:text-text-dim"
              tabIndex={-1}
            >
              {showPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          }
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
        />

        {loginError && (
          <div className="rounded-2xl px-4 py-3 text-sm bg-danger/10 border border-danger/25 text-danger">
            {loginError}
          </div>
        )}

        <Button size="xl" fullWidth type="submit" loading={loading} className="mt-2">
          Entrar como colaborador
        </Button>

        <p className="text-xs text-text-muted text-center pt-2 leading-relaxed">
          É administrador do painel? <button type="button" onClick={() => nav('/login')} className="text-primary font-semibold">Entrar aqui</button>
        </p>
      </form>
    </div>
  );
};

export default ColaboradorLoginPage;
