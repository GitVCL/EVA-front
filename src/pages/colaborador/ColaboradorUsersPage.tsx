import React, { useEffect, useState } from 'react';
import AppLayout from '../../components/AppLayout';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Input from '../../components/Input';
import Badge from '../../components/Badge';
import { useToast } from '../../components/Toast';
import { Plus, X, Loader2, UserPlus, Mail, Lock, Phone, Check, Clock, Crown, CalendarClock } from 'lucide-react';
import { createManagedUserApi, listManagedUsersApi } from '../../api/auth';
import type { ManagedUser, UserPlan } from '../../types';
import { formatPhone, validatePhone, normalizePhone } from '../../utils/phone';
import { planLabel, statusLabel, statusVariant, formatDate } from '../../utils/subscription';

const PLAN_OPTIONS: Array<{ id: UserPlan; title: string; description: string; price: string; Icon: typeof Clock }> = [
  { id: 'trial', title: 'Plano Teste', description: '30 dias grátis a partir da criação', price: 'R$ 0', Icon: Clock },
  { id: 'plus', title: 'Plano Plus', description: 'Liberado após pagamento da mensalidade', price: 'R$ 69,99/mês', Icon: Crown },
];

const ColaboradorUsersPage: React.FC = () => {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { showToast } = useToast();

  const [form, setForm] = useState<{ name: string; email: string; password: string; phone: string; plan: UserPlan }>({
    name: '', email: '', password: '', phone: '', plan: 'trial',
  });

  const load = async () => {
    setLoading(true);
    const res = await listManagedUsersApi();
    if (res.ok && res.data) setUsers(res.data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const resetForm = () => {
    setForm({ name: '', email: '', password: '', phone: '', plan: 'trial' });
    setShowForm(false);
  };

  const submit = async () => {
    if (form.name.trim().length < 2) { showToast('Informe o nome do cliente', 'error'); return; }
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) { showToast('Informe um e-mail válido', 'error'); return; }
    if (form.password.length < 6) { showToast('A senha deve ter ao menos 6 caracteres', 'error'); return; }
    if (form.phone && !validatePhone(form.phone)) { showToast('Telefone inválido', 'error'); return; }

    setSubmitting(true);
    const res = await createManagedUserApi({
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      password: form.password,
      phone: form.phone ? normalizePhone(form.phone) : null,
      plan: form.plan,
    });
    setSubmitting(false);

    if (!res.ok) {
      showToast(res.error || 'Erro ao criar conta', 'error');
      return;
    }

    showToast(`Conta de ${res.data?.name} criada (${planLabel[form.plan]})`, 'success');
    resetForm();
    await load();
  };

  return (
    <AppLayout variant="colaborador" title="Usuários" showBack>
      <div className="w-full px-4 pt-4 pb-4 flex flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold">Clientes</h2>
            <p className="text-text-dim text-sm mt-0.5">Contas que você criou</p>
          </div>
          {!showForm && (
            <Button size="sm" iconLeft={<Plus className="w-4 h-4" />} onClick={() => setShowForm(true)}>
              Nova
            </Button>
          )}
        </div>

        {showForm && (
          <Card variant="elevated" padding="md">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold">Nova conta de cliente</h3>
              <button onClick={resetForm} className="w-9 h-9 rounded-xl flex items-center justify-center text-text-muted hover:text-text" aria-label="Fechar">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col gap-3">
              <Input
                label="Nome *"
                name="name"
                placeholder="Ex.: João Silva"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
              <Input
                label="E-mail *"
                name="email"
                type="email"
                inputMode="email"
                placeholder="cliente@email.com"
                iconLeft={<Mail className="w-5 h-5" />}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
              <Input
                label="Senha *"
                name="password"
                type="password"
                placeholder="Mínimo 6 caracteres"
                iconLeft={<Lock className="w-5 h-5" />}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
              <Input
                label="Telefone"
                name="phone"
                inputMode="tel"
                placeholder="(11) 99999-9999"
                iconLeft={<Phone className="w-5 h-5" />}
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: formatPhone(e.target.value) })}
              />

              <div className="flex flex-col gap-2">
                <span className="text-sm font-medium text-text-dim">Plano *</span>
                <div className="grid grid-cols-2 gap-2">
                  {PLAN_OPTIONS.map(({ id, title, description, price, Icon }) => {
                    const selected = form.plan === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setForm({ ...form, plan: id })}
                        className={`text-left rounded-2xl p-3 border transition-colors
                          ${selected ? 'border-primary bg-primary/10' : 'border-border bg-bg-elev hover:bg-bg-hover'}`}
                      >
                        <div className="flex items-center justify-between">
                          <Icon className={`w-5 h-5 ${selected ? 'text-primary' : 'text-text-muted'}`} />
                          {selected && <Check className="w-4 h-4 text-primary" />}
                        </div>
                        <p className="font-semibold text-sm mt-2">{title}</p>
                        <p className="text-[11px] text-text-muted leading-snug mt-0.5">{description}</p>
                        <p className={`text-xs font-bold mt-1.5 ${selected ? 'text-primary' : 'text-text-dim'}`}>{price}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-2 pt-1">
                <Button variant="ghost" size="lg" onClick={resetForm}>Cancelar</Button>
                <Button size="lg" fullWidth loading={submitting} iconLeft={<Check className="w-4 h-4" />} onClick={submit}>
                  Criar conta
                </Button>
              </div>
            </div>
          </Card>
        )}

        {loading ? (
          <div className="py-10 flex flex-col items-center justify-center gap-2 text-text-dim">
            <Loader2 className="w-7 h-7 animate-spin text-primary" />
            <p className="text-sm">Carregando contas...</p>
          </div>
        ) : users.length === 0 ? (
          <Card padding="lg" className="text-center">
            <UserPlus className="w-10 h-10 mx-auto text-text-muted mb-2" />
            <h3 className="font-semibold">Nenhuma conta criada ainda</h3>
            <p className="text-text-dim text-sm mt-1">Crie a primeira conta de cliente para começar.</p>
          </Card>
        ) : (
          <div className="flex flex-col gap-3">
            {users.map((u) => (
              <Card key={u.id} variant="default" padding="md">
                <div className="flex items-start gap-3">
                  <div className={`w-11 h-11 rounded-2xl shrink-0 flex items-center justify-center font-bold
                    ${u.status === 'active' ? 'bg-primary/10 text-primary' : 'bg-bg-elev text-text-muted'}`}>
                    {u.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <h3 className="font-semibold text-base leading-tight truncate">{u.name}</h3>
                      <Badge variant={statusVariant[u.status]} size="sm">
                        {statusLabel[u.status]}
                      </Badge>
                    </div>
                    <p className="text-sm text-text-dim mt-0.5 truncate">{u.email}</p>
                    <div className="flex items-center gap-3 mt-2 text-xs text-text-muted flex-wrap">
                      <span className="flex items-center gap-1">
                        {u.plan === 'plus' ? <Crown className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                        {planLabel[u.plan]}
                      </span>
                      <span className="flex items-center gap-1">
                        <CalendarClock className="w-3.5 h-3.5" />
                        {u.daysRemaining > 0 ? `${u.daysRemaining} dia(s)` : formatDate(u.expiresAt)}
                      </span>
                      {u.phone && (
                        <span className="flex items-center gap-1">
                          <Phone className="w-3.5 h-3.5" />
                          {formatPhone(u.phone)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default ColaboradorUsersPage;
