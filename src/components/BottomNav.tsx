import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { CalendarPlus, LayoutDashboard, BookOpen, Clock, CalendarCheck, UserPlus, Wallet, Receipt, UserCog } from 'lucide-react';

type NavItem = { to: string; label: string; Icon: typeof BookOpen; exact?: boolean };

export type NavVariant = 'public' | 'admin' | 'colaborador' | 'user' | 'full';

const publicItems: NavItem[] = [
  { to: '/agendar', label: 'Agendar', Icon: CalendarPlus },
];

const adminItems: NavItem[] = [
  { to: '/dashboard', label: 'Início', Icon: LayoutDashboard },
  { to: '/aulas', label: 'Serviços', Icon: BookOpen },
  { to: '/horarios', label: 'Horários', Icon: Clock },
  { to: '/agendamentos', label: 'Agenda', Icon: CalendarCheck },
  { to: '/assinaturas', label: 'Assinaturas', Icon: Receipt },
];

const colaboradorItems: NavItem[] = [
  { to: '/colaborador', label: 'Início', Icon: LayoutDashboard, exact: true },
  { to: '/colaborador/usuarios', label: 'Usuários', Icon: UserPlus },
  { to: '/colaborador/carteira', label: 'Carteira', Icon: Wallet },
];

const userItems: NavItem[] = [
  { to: '/agendamentos', label: 'Agenda', Icon: CalendarCheck },
  { to: '/aulas', label: 'Serviços', Icon: BookOpen },
  { to: '/horarios', label: 'Horários', Icon: Clock },
  { to: '/assinatura', label: 'Assinatura', Icon: Receipt },
  { to: '/perfil', label: 'Perfil', Icon: UserCog },
];

const BottomNav: React.FC<{ variant?: NavVariant }> = ({ variant = 'public' }) => {
  const items =
    variant === 'admin' ? adminItems
    : variant === 'colaborador' ? colaboradorItems
    : variant === 'user' ? userItems
    : publicItems;
  const loc = useLocation();

  return (
    <nav
      className="
        fixed bottom-0 left-0 right-0 z-40
        px-2.5 pb-[calc(env(safe-area-inset-bottom,0)+10px)] pt-2.5
        bg-bg-card/95 backdrop-blur-lg border-t border-border
        supports-[backdrop-filter]:bg-bg/80
      "
    >
      <ul className="grid gap-1" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0,1fr))` }}>
        {items.map(({ to, label, Icon, exact }) => {
          const active = exact ? loc.pathname === to : loc.pathname.startsWith(to);
          return (
            <li key={to}>
              <NavLink
                to={to}
                className={`
                  flex flex-col items-center justify-center gap-1 py-2 rounded-xl
                  transition-colors duration-150 min-h-[54px]
                  ${active ? 'text-primary' : 'text-text-muted hover:text-text-dim'}
                `}
              >
                <Icon className={`w-6 h-6 ${active ? 'stroke-[2.2px]' : ''}`} />
                <span className={`text-[11px] font-medium leading-none ${active ? 'font-semibold' : ''}`}>
                  {label}
                </span>
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default BottomNav;
