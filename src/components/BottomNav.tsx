import React, { useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  CalendarPlus, House, Tag, Clock, CalendarCheck, UserPlus, Wallet, Receipt, UserCog, Ellipsis, LogOut,
} from 'lucide-react';
import { Simbolo } from './Marca';
import { useAuth } from '../contexts/AuthContext';

type NavItem = { to: string; label: string; Icon: typeof House; exact?: boolean };

export type NavVariant = 'public' | 'admin' | 'colaborador' | 'user' | 'full';

const agendar: NavItem = { to: '/agendar', label: 'Agendar', Icon: CalendarPlus };

const operacao: NavItem[] = [
  { to: '/dashboard', label: 'Início', Icon: House },
  { to: '/agendamentos', label: 'Agenda', Icon: CalendarCheck },
  { to: '/horarios', label: 'Horários', Icon: Clock },
  { to: '/aulas', label: 'Serviços', Icon: Tag },
];

const itensPorTipo: Record<NavVariant, NavItem[]> = {
  full: [],
  public: [agendar],
  admin: [...operacao, { to: '/assinaturas', label: 'Assinaturas', Icon: Receipt }],
  user: [
    ...operacao,
    { to: '/assinatura', label: 'Assinatura', Icon: Receipt },
    { to: '/perfil', label: 'Perfil', Icon: UserCog },
  ],
  colaborador: [
    { to: '/colaborador', label: 'Início', Icon: House, exact: true },
    { to: '/colaborador/usuarios', label: 'Usuários', Icon: UserPlus },
    { to: '/colaborador/carteira', label: 'Carteira', Icon: Wallet },
  ],
};

/** Atalhos do início: as mesmas páginas do menu, sem o próprio início. */
export const atalhosDe = (tipo: NavVariant) => itensPorTipo[tipo].filter((i) => i.to !== '/dashboard');

const BottomNav: React.FC<{ variant?: NavVariant; logoutTo?: string }> = ({ variant = 'public', logoutTo = '/login' }) => {
  const items = itensPorTipo[variant];
  const operando = variant === 'admin' || variant === 'user';
  const loc = useLocation();
  const nav = useNavigate();
  const { user, logout } = useAuth();
  const [mais, setMais] = useState(false);
  useEffect(() => setMais(false), [loc.pathname]);
  useEffect(() => {
    if (!mais) return;
    const fechar = (e: KeyboardEvent) => e.key === 'Escape' && setMais(false);
    window.addEventListener('keydown', fechar);
    return () => window.removeEventListener('keydown', fechar);
  }, [mais]);

  const link = ({ to, label, Icon, exact }: NavItem, destaque = false) => (
    <NavLink key={to} to={to} end={exact} className={destaque ? 'ag-destaque' : undefined}>
      <i><Icon size={destaque ? 26 : 23} /></i>
      {label}
    </NavLink>
  );

  // No celular cabem 5: início, agenda, agendar em destaque, horários e "Mais".
  const resto = operando ? items.slice(3) : [];

  return (
    <>
      <div className="ag-barra">
        {mais && (
          <>
            <button type="button" className="ag-fundo" aria-label="Fechar menu" onClick={() => setMais(false)} />
            <div className="ag-mais" id="ag-mais">{resto.map((i) => link(i))}</div>
          </>
        )}
        <nav aria-label="Menu principal">
          {operando ? (
            <>
              {items.slice(0, 2).map((i) => link(i))}
              {link(agendar, true)}
              {link(items[2]!)}
              <button
                type="button"
                aria-expanded={mais}
                aria-controls="ag-mais"
                className={resto.some((i) => loc.pathname.startsWith(i.to)) ? 'active' : undefined}
                onClick={() => setMais((m) => !m)}
              >
                <i><Ellipsis size={23} /></i>
                Mais
              </button>
            </>
          ) : (
            items.map((i) => link(i))
          )}
        </nav>
      </div>

      <aside className="ag-lateral">
        <div className="ag-marca"><Simbolo />Agendapp</div>
        <nav aria-label="Menu principal">
          {items.map((i) => link(i))}
          {operando && link(agendar)}
        </nav>
        {user && (
          <div className="ag-conta">
            <b>{user.name}</b>
            <button type="button" onClick={() => { logout(); nav(logoutTo, { replace: true }); }}>
              <i><LogOut size={21} /></i>
              Sair
            </button>
          </div>
        )}
      </aside>
    </>
  );
};

export default BottomNav;
