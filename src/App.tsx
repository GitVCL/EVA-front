import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';

import HomePage from './pages/HomePage';
import BookingPage from './pages/booking/BookingPage';
import BookingConfirmationPage from './pages/booking/BookingConfirmationPage';
import LoginPage from './pages/admin/LoginPage';
import DashboardPage from './pages/admin/DashboardPage';
import ClassesPage from './pages/admin/ClassesPage';
import SchedulesPage from './pages/admin/SchedulesPage';
import AppointmentsPage from './pages/admin/AppointmentsPage';
import SubscriptionsPage from './pages/admin/SubscriptionsPage';
import ColaboradorLoginPage from './pages/colaborador/ColaboradorLoginPage';
import ColaboradorHomePage from './pages/colaborador/ColaboradorHomePage';
import ColaboradorUsersPage from './pages/colaborador/ColaboradorUsersPage';
import ColaboradorWalletPage from './pages/colaborador/ColaboradorWalletPage';
import AssinaturaPage from './pages/user/AssinaturaPage';
import PerfilPage from './pages/user/PerfilPage';
import PublicProviderPage from './pages/public/PublicProviderPage';

const STAFF_ROLES = ['colaborador', 'super'] as const;
// Admin e o prestador (role 'user') compartilham as telas de operação.
const OPERATION_ROLES = ['admin', 'super', 'user'] as const;

const App: React.FC = () => {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/agendar" element={<BookingPage />} />
      <Route path="/agendar/confirmacao" element={<BookingConfirmationPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/u/:slug" element={<PublicProviderPage />} />

      <Route path="/colaborador/login" element={<ColaboradorLoginPage />} />
      <Route
        path="/colaborador"
        element={
          <ProtectedRoute roles={[...STAFF_ROLES]} loginPath="/colaborador/login">
            <ColaboradorHomePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/colaborador/usuarios"
        element={
          <ProtectedRoute roles={[...STAFF_ROLES]} loginPath="/colaborador/login">
            <ColaboradorUsersPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/colaborador/carteira"
        element={
          <ProtectedRoute roles={[...STAFF_ROLES]} loginPath="/colaborador/login">
            <ColaboradorWalletPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute roles={[...OPERATION_ROLES]}>
            <DashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/aulas"
        element={
          <ProtectedRoute roles={[...OPERATION_ROLES]}>
            <ClassesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/horarios"
        element={
          <ProtectedRoute roles={[...OPERATION_ROLES]}>
            <SchedulesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/agendamentos"
        element={
          <ProtectedRoute roles={[...OPERATION_ROLES]}>
            <AppointmentsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/assinaturas"
        element={
          <ProtectedRoute roles={['admin', 'super']}>
            <SubscriptionsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/assinatura"
        element={
          <ProtectedRoute roles={['user']}>
            <AssinaturaPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/perfil"
        element={
          <ProtectedRoute roles={['user']}>
            <PerfilPage />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default App;
