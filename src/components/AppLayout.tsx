import React from 'react';
import { useLocation } from 'react-router-dom';
import Header from './Header';
import BottomNav, { type NavVariant } from './BottomNav';
import { useAuth } from '../contexts/AuthContext';

interface Props {
  children: React.ReactNode;
  variant?: NavVariant;
  title?: string;
  showBack?: boolean;
  showLogout?: boolean;
  showLogin?: boolean;
}

const PUBLIC_PATHS_NO_NAV = ['/login', '/colaborador/login'];

const AppLayout: React.FC<Props> = ({ children, variant = 'public', title, showBack, showLogout, showLogin }) => {
  const loc = useLocation();
  const { user } = useAuth();
  // O prestador (role 'user') navega sempre com o footer próprio, exceto em telas full.
  const navVariant: NavVariant =
    variant === 'full' ? 'full' : user?.role === 'user' ? 'user' : variant;
  const showNav = navVariant !== 'full' && !PUBLIC_PATHS_NO_NAV.includes(loc.pathname);
  const logoutTo = variant === 'colaborador' ? '/colaborador/login' : '/login';

  return (
    <div className="min-h-[100dvh] w-full bg-bg flex flex-col text-text">
      <Header
        title={title}
        showBack={showBack}
        showLogout={showLogout}
        showLogin={showLogin ?? variant === 'public'}
        logoutTo={logoutTo}
      />

      <main className="flex-1 w-full max-w-[520px] mx-auto safe-bottom">
        {children}
      </main>

      {showNav && <BottomNav variant={navVariant} />}
    </div>
  );
};

export default AppLayout;
