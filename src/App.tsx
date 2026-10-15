import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Navbar } from './components/Navbar';
import { ProtectedRoute } from './components/ProtectedRoute';

// Pages
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { SearchPage } from './pages/SearchPage';
import { SmartMatchPage } from './pages/SmartMatchPage';
import { ReportPage } from './pages/ReportPage';
import { MyReportsPage } from './pages/MyReportsPage';
import { StaffDashboardPage } from './pages/StaffDashboardPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { ProfilePage } from './pages/ProfilePage';
import { HelpSafetyPage } from './pages/HelpSafetyPage';
import { AuthPages } from './pages/AuthPages';

export const App: React.FC = () => {
  const location = useLocation();
  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';

  return (
    <div
      className={`min-h-[100dvh] w-full flex flex-col antialiased selection:bg-[#2563EB] selection:text-white ${
        isAuthPage ? 'bg-[#070D1A] text-white' : 'bg-[#F1F5F9] text-[#0F172A]'
      }`}
    >
      {/* Navigation (rendered on standard portal pages; auth page uses integrated full-screen header) */}
      {!isAuthPage && <Navbar />}

      {/* Main Content with Route Transition */}
      <main
        className={`flex-1 w-full ${
          isAuthPage
            ? 'p-0 m-0 max-w-none flex flex-col min-h-[100dvh]'
            : 'max-w-[1360px] mx-auto p-4 md:p-8'
        }`}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1.0] }}
            className={`w-full ${isAuthPage ? 'flex-1 flex flex-col min-h-[100dvh]' : ''}`}
          >
            <Routes location={location}>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/search" element={<SearchPage />} />
              <Route path="/help" element={<HelpSafetyPage />} />
              <Route path="/login" element={<AuthPages />} />
              <Route path="/register" element={<AuthPages />} />

              {/* Student Dashboard */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <DashboardPage />
                  </ProtectedRoute>
                }
              />

              {/* Protected Campus User Features */}
              <Route
                path="/smart-match"
                element={
                  <ProtectedRoute>
                    <SmartMatchPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/report"
                element={
                  <ProtectedRoute>
                    <ReportPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-reports"
                element={
                  <ProtectedRoute>
                    <MyReportsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/claims"
                element={
                  <ProtectedRoute>
                    <MyReportsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />

              {/* Staff Custody Terminal */}
              <Route
                path="/staff"
                element={
                  <ProtectedRoute allowedRoles={['staff']}>
                    <StaffDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/staff/*"
                element={
                  <ProtectedRoute allowedRoles={['staff']}>
                    <StaffDashboardPage />
                  </ProtectedRoute>
                }
              />

              {/* Admin Console */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminDashboardPage />
                  </ProtectedRoute>
                }
              />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
};
