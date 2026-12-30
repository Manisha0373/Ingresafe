import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './layouts/AppLayout';
import { ProtectedRoute, PublicOnlyRoute } from './routes/ProtectedRoute';
import { AuthProvider } from './store/AuthContext';
import { ToastProvider } from './store/ToastContext';

const WelcomePage = lazy(() =>
  import('./pages/WelcomePage').then((m) => ({ default: m.WelcomePage }))
);
const LoginPage = lazy(() =>
  import('./pages/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const RegisterPage = lazy(() =>
  import('./pages/RegisterPage').then((m) => ({ default: m.RegisterPage }))
);
const ForgotPasswordPage = lazy(() =>
  import('./pages/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage }))
);
const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const ScanPage = lazy(() =>
  import('./pages/ScanPage').then((m) => ({ default: m.ScanPage }))
);
const ReviewIngredientsPage = lazy(() =>
  import('./pages/ReviewIngredientsPage').then((m) => ({ default: m.ReviewIngredientsPage }))
);
const AnalysisResultsPage = lazy(() =>
  import('./pages/AnalysisResultsPage').then((m) => ({ default: m.AnalysisResultsPage }))
);
const IngredientDetailsPage = lazy(() =>
  import('./pages/IngredientDetailsPage').then((m) => ({ default: m.IngredientDetailsPage }))
);
const HiddenIngredientsPage = lazy(() =>
  import('./pages/HiddenIngredientsPage').then((m) => ({ default: m.HiddenIngredientsPage }))
);
const HistoryPage = lazy(() =>
  import('./pages/HistoryPage').then((m) => ({ default: m.HistoryPage }))
);
const ReportsPage = lazy(() =>
  import('./pages/ReportsPage').then((m) => ({ default: m.ReportsPage }))
);
const ProfilePage = lazy(() =>
  import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage }))
);
const SettingsPage = lazy(() =>
  import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);
const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const PremiumPage = lazy(() =>
  import('./pages/PremiumPage').then((m) => ({ default: m.PremiumPage }))
);

const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-[#FFFDF7]">
    <div className="h-9 w-9 rounded-full border-3 border-[#F48FB1] border-t-[#EC407A] animate-spin" />
  </div>
);

export function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* Public Routes */}
              <Route element={<PublicOnlyRoute />}>
                <Route path="/welcome" element={<WelcomePage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              </Route>

              {/* Protected App Routes */}
              <Route element={<ProtectedRoute />}>
                <Route element={<AppLayout />}>
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/scan" element={<ScanPage />} />
                  <Route path="/review" element={<ReviewIngredientsPage />} />
                  <Route path="/results" element={<AnalysisResultsPage />} />
                  <Route path="/scans/:scanId" element={<AnalysisResultsPage />} />
                  <Route path="/ingredients/:name" element={<IngredientDetailsPage />} />
                  <Route path="/hidden-ingredients" element={<HiddenIngredientsPage />} />
                  <Route path="/history" element={<HistoryPage />} />
                  <Route path="/reports" element={<ReportsPage />} />
                  <Route path="/profile" element={<ProfilePage />} />
                  <Route path="/settings" element={<SettingsPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/premium" element={<PremiumPage />} />
                </Route>
              </Route>

              {/* Default & Fallback */}
              <Route path="/" element={<Navigate to="/welcome" replace />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </Suspense>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
