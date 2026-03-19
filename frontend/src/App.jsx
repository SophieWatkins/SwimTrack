import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';

import DashboardPage from './pages/dashboard/DashboardPage';

import AddChildPage from './pages/children/AddChildPage';
import ChildProfilePage from './pages/children/ChildProfilePage';
import EditChildPage from './pages/children/EditChildPage';

import AssessmentsPage from './pages/assessments/AssessmentsPage';
import BadgesPage from './pages/badges/BadgesPage';
import TermReportPage from './pages/reports/TermReportPage';
import MidTermReportPage from './pages/reports/MidTermReportPage';

import ClassBrowserPage from './pages/classes/ClassBrowserPage';
import SlotPreferencesPage from './pages/classes/SlotPreferencesPage';

import PaymentPage from './pages/payments/PaymentPage';
import PaymentHistoryPage from './pages/payments/PaymentHistoryPage';
import SavedCardsPage from './pages/payments/SavedCardsPage';

import NotificationsPage from './pages/notifications/NotificationsPage';

import AccountPage from './pages/account/AccountPage';
import EditProfilePage from './pages/account/EditProfilePage';
import ChangePasswordPage from './pages/account/ChangePasswordPage';

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />

        {/* Protected routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route path="/" element={<DashboardPage />} />

            <Route path="/children/add" element={<AddChildPage />} />
            <Route path="/children/:childId" element={<ChildProfilePage />} />
            <Route path="/children/:childId/edit" element={<EditChildPage />} />

            <Route path="/children/:childId/assessments" element={<AssessmentsPage />} />
            <Route path="/children/:childId/badges" element={<BadgesPage />} />
            <Route path="/children/:childId/reports/term/:termId" element={<TermReportPage />} />
            <Route path="/children/:childId/reports/mid-term/:termId" element={<MidTermReportPage />} />

            <Route path="/classes" element={<ClassBrowserPage />} />
            <Route path="/classes/preferences/:childId" element={<SlotPreferencesPage />} />

            <Route path="/payments" element={<PaymentHistoryPage />} />
            <Route path="/payments/pay/:enrolmentId" element={<PaymentPage />} />
            <Route path="/cards" element={<SavedCardsPage />} />

            <Route path="/notifications" element={<NotificationsPage />} />

            <Route path="/account" element={<AccountPage />} />
            <Route path="/account/edit" element={<EditProfilePage />} />
            <Route path="/account/change-password" element={<ChangePasswordPage />} />
          </Route>
        </Route>

        {/* 404 */}
        <Route path="*" element={
          <div className="container" style={{ padding: '60px 16px', textAlign: 'center' }}>
            <h1>Page not found</h1>
            <p style={{ marginTop: 8, color: 'var(--color-text-secondary)' }}>
              The page you're looking for doesn't exist.
            </p>
            <a href="/" style={{ marginTop: 16, display: 'inline-block' }}>Go to dashboard</a>
          </div>
        } />
      </Routes>
    </AuthProvider>
  );
}
