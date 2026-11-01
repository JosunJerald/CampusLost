import React from 'react';
import { Routes, Route, Navigate, useLocation, Link } from 'react-router-dom';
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
    <div className="min-h-[100dvh] w-full flex flex-col antialiased bg-[#FBFBFD] dark:bg-[#171918] text-[#1D1D1F] dark:text-[#F5F5F2] selection:bg-[#2D5A43] selection:text-white dark:selection:bg-[#8BB79A] dark:selection:text-[#171918] font-sans transition-colors duration-200">
      {/* Navigation (rendered on standard portal pages) */}
      {!isAuthPage && <Navbar />}

      {/* Main Content with Route Transition */}
      <main
        className={`flex-1 w-full ${
          isAuthPage
            ? 'p-0 m-0 max-w-none flex flex-col min-h-[100dvh]'
            : 'max-w-[1280px] mx-auto px-4 sm:px-6 md:px-8 py-6 md:py-10'
        }`}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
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
                  <ProtectedRoute allowedRoles={['student']}>
                    <SmartMatchPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/report"
                element={
                  <ProtectedRoute allowedRoles={['student', 'staff']}>
                    <ReportPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-reports"
                element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <MyReportsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/claims"
                element={
                  <ProtectedRoute allowedRoles={['student']}>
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

      {/* Apple-style minimalist institutional footer */}
      {!isAuthPage && (
        <footer className="w-full border-t border-black/[0.06] dark:border-white/[0.08] bg-[#FBFBFD] dark:bg-[#171918] py-8 px-4 sm:px-6 md:px-8 text-xs text-[#86868B] dark:text-[#A6AAA6] transition-colors duration-200">
          <div className="max-w-[1280px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F2]">CampusLost</span>
              <span>·</span>
              <span>Easwari Engineering College</span>
              <span>·</span>
              <span>Admin Block Rm 104</span>
            </div>
            <div className="flex items-center gap-6">
              <Link to="/help" className="hover:text-[#1D1D1F] dark:hover:text-[#F5F5F2] transition-colors">
                Custody Regulations
              </Link>
              <Link to="/search" className="hover:text-[#1D1D1F] dark:hover:text-[#F5F5F2] transition-colors">
                Public Directory
              </Link>
              <span className="text-[#86868B] dark:text-[#7A7F7A]">Local Development Instance</span>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
};
