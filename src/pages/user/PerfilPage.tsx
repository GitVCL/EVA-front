import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../../components/AppLayout';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Input from '../../components/Input';
import { useToast } from '../../components/Toast';
import {
  Loader2, Link2, Copy, Check, RefreshCw, QrCode, KeyRound, User, Receipt, ExternalLink, Phone,
} from 'lucide-react';
import { getProviderMeApi, updateProviderPhoneApi, updateProviderPixApi, updateProviderSlugApi } from '../../api/auth';
import type { ProviderProfile } from '../../types';
import { formatPhone, normalizePhone, validatePhone } from '../../utils/phone';

const PerfilPage: React.FC = () => {
  const [profile, setProfile] = useState<ProviderProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [savingPix, setSavingPix] = useState(false);
  const [savingSlug, setSavingSlug] = useState(false);
  const [savingPhone, setSavingPhone] = useState(false);
  const [phone, setPhone] = useState('');
  const [slugInput, setSlugInput] = useState('');
  const [pix, setPix] = useState({ key: '', holder: '', qrImageUrl: '' });
  const { showToast } = useToast();
  const nav = useNavigate();

  const load = async () => {
    setLoading(true);
    const res = await getProviderMeApi();
    if (res.ok && res.data) {
      setProfile(res.data);
      setPhone(res.data.phone ? formatPhone(res.data.phone) : '');
      setSlugInput(res.data.slug || '');
      setPix(res.data.pix);
    } else {
      showToast(res.error || 'Erro ao carregar perfil', 'error');
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const publicUrl = profile?.slug ? `${window.location.origin}/u/${profile.slug}` : '';

  const copyLink = async () => {
    if (!publicUrl) return;
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      showToast('Link copiado', 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Não foi possível copiar o link', 'error');
    }
  };

  const savePhone = async () => {
    const digits = normalizePhone(phone);
    if (digits && !validatePhone(digits)) {
      showToast('Telefone inválido. Informe o DDD e o número.', 'error');
      return;
    }
    setSavingPhone(true);
    const res = await updateProviderPhoneApi(digits);
    setSavingPhone(false);
    if (!res.ok) {
      showToast(res.error || 'Erro ao salvar telefone', 'error');
      return;
    }
    const saved = res.data?.phone ?? null;
    setProfile((p) => (p ? { ...p, phone: saved } : p));
    setPhone(saved ? formatPhone(saved) : '');
    showToast(saved ? 'WhatsApp salvo' : 'WhatsApp removido', 'success');
  };

  const saveSlug = async () => {
    setSavingSlug(true);
    const res = await updateProviderSlugApi(slugInput.trim());
    setSavingSlug(false);
    if (!res.ok) {
      showToast(res.error || 'Erro ao salvar link', 'error');
      return;
    }
    const slug = res.data?.slug || slugInput.trim();
    setProfile((p) => (p ? { ...p, slug } : p));
    setSlugInput(slug);
    showToast('Link atualizado', 'success');
  };

  const savePix = async () => {
    setSavingPix(true);
    const res = await updateProviderPixApi({
      key: pix.key.trim(),
      holder: pix.holder.trim(),
      qrImageUrl: pix.qrImageUrl.trim(),
    });
    setSavingPix(false);
    if (!res.ok) {
      showToast(res.error || 'Erro ao salvar PIX', 'error');
      return;
    }
    if (res.data) setPix(res.data);
    showToast('Chave PIX salva', 'success');
  };

  if (loading) {
    return (
      <AppLayout variant="user" title="Perfil" showLogout>
        <div className="min-h-[60dvh] flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout variant="user" title="Perfil" showLogout>
      <div className="w-full px-4 pt-4 pb-8 flex flex-col gap-4">
        <Card variant="elevated" padding="md">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <User className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <h2 className="font-extrabold truncate">{profile?.name}</h2>
              <p className="text-xs text-text-dim truncate">{profile?.email}</p>
            </div>
          </div>
        </Card>

        {/* WhatsApp para o cliente */}
        <div>
          <h3 className="font-bold text-lg mb-2.5">WhatsApp para contato</h3>
          <Card variant="default" padding="md" className="flex flex-col gap-3">
            <p className="text-xs text-text-dim leading-snug">
              Quem agenda com você pode ver este número e te chamar no WhatsApp. Deixe em branco para não mostrar.
            </p>
            <Input
              label="WhatsApp com DDD"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="(11) 99999-9999"
              value={phone}
              onChange={(e) => setPhone(/\d/.test(e.target.value) ? formatPhone(e.target.value) : '')}
              iconLeft={<Phone className="w-5 h-5" />}
            />
            <Button size="lg" fullWidth loading={savingPhone} iconLeft={<Check className="w-5 h-5" />} onClick={savePhone}>
              Salvar WhatsApp
            </Button>
          </Card>
        </div>

        {/* Link público */}
        <div>
          <h3 className="font-bold text-lg mb-2.5">Seu link de agendamento</h3>
          <Card variant="default" padding="md" className="flex flex-col gap-3">
            <p className="text-xs text-text-dim leading-snug">
              Compartilhe este link com seus clientes. É por ele que eles veem seus serviços e solicitam um horário.
            </p>

            {publicUrl ? (
              <div className="flex items-center gap-2 rounded-2xl bg-bg-elev border border-border px-3 py-2.5">
                <Link2 className="w-4 h-4 text-primary shrink-0" />
                <p className="flex-1 text-sm break-all text-text-dim">{publicUrl}</p>
                <button
                  type="button"
                  onClick={copyLink}
                  className="shrink-0 w-9 h-9 rounded-xl flex items-center justify-center text-primary hover:bg-primary/10"
                  aria-label="Copiar link"
                >
                  {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                </button>
              </div>
            ) : (
              <p className="text-sm text-warning leading-snug">
                Você ainda não definiu um link. Escolha um nome abaixo para gerar seu link público.
              </p>
            )}

            <div className="flex flex-col gap-2">
              <Input
                label="Nome do link"
                placeholder="ex.: meu-atelie"
                value={slugInput}
                onChange={(e) => setSlugInput(e.target.value)}
                iconLeft={<Link2 className="w-5 h-5" />}
              />
              <div className="flex gap-2">
                {publicUrl && (
                  <Button
                    variant="secondary"
                    size="lg"
                    iconLeft={<ExternalLink className="w-4.5 h-4.5" />}
                    onClick={() => window.open(publicUrl, '_blank')}
                  >
                    Abrir
                  </Button>
                )}
                <Button size="lg" fullWidth loading={savingSlug} onClick={saveSlug}>
                  Salvar link
                </Button>
              </div>
            </div>
          </Card>
        </div>

        {/* PIX próprio */}
        <div>
          <h3 className="font-bold text-lg mb-2.5">Chave PIX para recebimento</h3>
          <Card variant="default" padding="md" className="flex flex-col gap-3">
            <p className="text-xs text-text-dim leading-snug">
              Esta chave aparece para o cliente no momento de pagar. Informe os dados da conta onde você quer receber.
            </p>
            <Input
              label="Chave PIX"
              placeholder="CPF, e-mail, telefone ou chave aleatória"
              value={pix.key}
              onChange={(e) => setPix({ ...pix, key: e.target.value })}
              iconLeft={<KeyRound className="w-5 h-5" />}
            />
            <Input
              label="Nome do recebedor"
              placeholder="Nome que aparece no PIX"
              value={pix.holder}
              onChange={(e) => setPix({ ...pix, holder: e.target.value })}
              iconLeft={<User className="w-5 h-5" />}
            />
            <Input
              label="URL do QR Code (opcional)"
              placeholder="https://..."
              value={pix.qrImageUrl}
              onChange={(e) => setPix({ ...pix, qrImageUrl: e.target.value })}
              iconLeft={<QrCode className="w-5 h-5" />}
            />
            <Button size="lg" fullWidth loading={savingPix} iconLeft={<Check className="w-5 h-5" />} onClick={savePix}>
              Salvar PIX
            </Button>
          </Card>
        </div>

        <Button
          variant="secondary"
          size="lg"
          fullWidth
          iconLeft={<Receipt className="w-4 h-4" />}
          onClick={() => nav('/assinatura')}
        >
          Ver minha assinatura
        </Button>

        <Button variant="ghost" size="lg" fullWidth iconLeft={<RefreshCw className="w-4 h-4" />} onClick={load}>
          Atualizar
        </Button>
      </div>
    </AppLayout>
  );
};

export default PerfilPage;
