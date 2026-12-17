import type { ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useAppState } from '@/hooks/useAppState';
import { AccountSettingsPage } from '@/pages/AccountSettingsPage';
import { ContributionEvaluationPage } from '@/pages/ContributionEvaluationPage';
import { ContributorDetailPage } from '@/pages/ContributorDetailPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { LeaderboardPage } from '@/pages/LeaderboardPage';
import { LoginPage } from '@/pages/LoginPage';
import { ReportDetailPage } from '@/pages/ReportDetailPage';
import { ReportPage } from '@/pages/ReportPage';
import { ReportsPage } from '@/pages/ReportsPage';
import { RewardsPage } from '@/pages/RewardsPage';

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAppState();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

function RootRedirect() {
  const { isAuthenticated } = useAppState();
  return <Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />;
}

export function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<ReportPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/lapor" element={<ReportPage />} />

        <Route
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/reports/:id" element={<ReportDetailPage />} />
          <Route path="/leaderboard" element={<LeaderboardPage />} />
          <Route path="/contributors/:id" element={<ContributorDetailPage />} />
          <Route path="/rewards" element={<RewardsPage />} />
          <Route
            path="/contribution-evaluation"
            element={<ContributionEvaluationPage />}
          />
          <Route
            path="/settings"
            element={<Navigate to="/settings/accounts" replace />}
          />
          <Route path="/settings/accounts" element={<AccountSettingsPage />} />
        </Route>

        <Route path="*" element={<RootRedirect />} />
      </Routes>
    </BrowserRouter>
  );
}
