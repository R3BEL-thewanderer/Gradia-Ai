import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { AuthProvider, useAuth } from './lib/auth';
import './App.css';

// Eagerly loaded pages (critical path)
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardLayout from './layouts/DashboardLayout';

// Lazy-loaded dashboard pages (code-split for performance)
const DashboardPage = lazy(() => import('./pages/dashboard/DashboardPage'));
const CoursesPage = lazy(() => import('./pages/dashboard/CoursesPage'));
const CalendarPage = lazy(() => import('./pages/dashboard/CalendarPage'));
const AnalyticsPage = lazy(() => import('./pages/dashboard/AnalyticsPage'));
const AIChatPage = lazy(() => import('./pages/dashboard/AIChatPage'));
const FlashcardsPage = lazy(() => import('./pages/dashboard/FlashcardsPage'));
const QuizPage = lazy(() => import('./pages/dashboard/QuizPage'));
const MindMapPage = lazy(() => import('./pages/dashboard/MindMapPage'));
const SettingsPage = lazy(() => import('./pages/dashboard/SettingsPage'));
const PricingPage = lazy(() => import('./pages/dashboard/PricingPage'));

// Loading fallback for lazy-loaded pages
const PageLoader = () => (
  <div className="flex-1 flex items-center justify-center min-h-[50vh]">
    <div className="flex flex-col items-center gap-3">
      <div className="w-10 h-10 border-3 border-[#F4B23A] border-t-transparent rounded-full animate-spin" />
      <span className="text-[rgba(246,247,251,0.5)] text-sm">Loading...</span>
    </div>
  </div>
);

// Protected route component
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#2B3C43] flex items-center justify-center">
        <div className="w-10 h-10 border-3 border-[#F4B23A] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

// Public route that redirects to dashboard if authenticated
const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#2B3C43] flex items-center justify-center">
        <div className="w-10 h-10 border-3 border-[#F4B23A] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

function App() {
  return (
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
      <AuthProvider>
        <Router>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* Public routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={
                <PublicRoute>
                  <LoginPage />
                </PublicRoute>
              } />
              <Route path="/register" element={
                <PublicRoute>
                  <RegisterPage />
                </PublicRoute>
              } />

              {/* Dashboard routes - all lazy-loaded */}
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }>
                <Route index element={<DashboardPage />} />
                <Route path="courses" element={<CoursesPage />} />
                <Route path="calendar" element={<CalendarPage />} />
                <Route path="analytics" element={<AnalyticsPage />} />
                <Route path="ai-chat" element={<AIChatPage />} />
                <Route path="flashcards" element={<FlashcardsPage />} />
                <Route path="quiz" element={<QuizPage />} />
                <Route path="mindmap" element={<MindMapPage />} />
                <Route path="settings" element={<SettingsPage />} />
                <Route path="pricing" element={<PricingPage />} />
              </Route>

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </Router>
      </AuthProvider>
    </GoogleOAuthProvider>
  );
}

export default App;
