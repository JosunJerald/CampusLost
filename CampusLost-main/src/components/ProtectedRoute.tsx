import React from 'react';
import { Navigate, useLocation, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types';
import { ShieldAlert, UserCheck, ArrowRight, Home } from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { currentUser, switchRole } = useApp();
  const location = useLocation();

  // 1. Session check: if not logged in, redirect to login page with return url
  if (!currentUser) {
    return (
      <Navigate
        to={`/login?redirect=${encodeURIComponent(location.pathname + location.search)}`}
        replace
      />
    );
  }

  // 2. Role check: if the user's current role does not match allowedRoles for this route
  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    const roleLabels: Record<UserRole, string> = {
      student: 'Student',
      staff: 'Staff Custody Officer',
      admin: 'Campus Administrator',
    };

    const targetRole = allowedRoles[0];
    const isDemo = Boolean(currentUser.isDemo);

    return (
      <div className="max-w-2xl mx-auto my-8 p-6 sm:p-8 bg-white dark:bg-[#202321] border border-black/[0.08] dark:border-white/[0.08] rounded-3xl shadow-xl space-y-5">
        <div className={`flex items-center gap-3 p-4 rounded-2xl border ${
          isDemo
            ? 'text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/40'
            : 'text-rose-800 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800/40'
        }`}>
          <ShieldAlert className="w-6 h-6 shrink-0" />
          <div>
            <h2 className="text-sm font-bold text-[#1D1D1F] dark:text-[#F5F5F2]">
              {isDemo ? 'Demonstration Role Notice: Restricted Route' : 'Access Denied — Insufficient Permissions'}
            </h2>
            <p className="text-xs mt-0.5 opacity-90">
              This area is restricted to authorized <strong>{roleLabels[targetRole]}</strong> accounts.
            </p>
          </div>
        </div>

        <div className="space-y-3 text-xs text-[#6E6E73] dark:text-[#A6AAA6] leading-relaxed">
          <p>
            You are currently signed in as <strong className="text-[#1D1D1F] dark:text-[#F5F5F2]">{currentUser.name}</strong> with the authenticated role of{' '}
            <span className="capitalize font-semibold text-[#2D5A43] dark:text-[#8BB79A]">"{currentUser.role}"</span>.
          </p>
          {isDemo ? (
            <p>
              In this interactive demo session, you can switch between verified demonstration accounts or return to your designated role workspace.
            </p>
          ) : (
            <p>
              Your account does not possess the privileged credentials required to access this portal section. Please return to your designated workspace or contact campus IT administration if you believe this is an error.
            </p>
          )}
        </div>

        <div className="pt-2 flex flex-wrap items-center gap-3">
          {isDemo && (
            <button
              onClick={() => switchRole(targetRole)}
              className="px-4 py-2.5 bg-[#2D5A43] hover:bg-[#204633] dark:bg-[#8BB79A] dark:hover:bg-[#729E80] text-white dark:text-[#171918] font-semibold text-xs rounded-xl shadow-xs flex items-center gap-2 transition-all cursor-pointer"
            >
              <UserCheck className="w-4 h-4" />
              Switch Demo Persona to {roleLabels[targetRole]}
            </button>
          )}

          {currentUser.role === 'student' && (
            <Link
              to="/dashboard"
              className="px-4 py-2.5 border border-black/[0.08] dark:border-white/[0.08] hover:bg-[#F5F5F7] dark:hover:bg-[#292D2A] text-[#1D1D1F] dark:text-[#F5F5F2] font-semibold text-xs rounded-xl transition-colors flex items-center gap-1.5"
            >
              <Home className="w-4 h-4 text-[#2D5A43] dark:text-[#8BB79A]" /> Return to Student Dashboard
            </Link>
          )}

          {currentUser.role === 'staff' && (
            <Link
              to="/staff"
              className="px-4 py-2.5 border border-black/[0.08] dark:border-white/[0.08] hover:bg-[#F5F5F7] dark:hover:bg-[#292D2A] text-[#1D1D1F] dark:text-[#F5F5F2] font-semibold text-xs rounded-xl transition-colors flex items-center gap-1.5"
            >
              <ArrowRight className="w-4 h-4 text-[#2D5A43] dark:text-[#8BB79A]" /> Go to Staff Custody Desk
            </Link>
          )}

          {currentUser.role === 'admin' && (
            <Link
              to="/admin"
              className="px-4 py-2.5 border border-black/[0.08] dark:border-white/[0.08] hover:bg-[#F5F5F7] dark:hover:bg-[#292D2A] text-[#1D1D1F] dark:text-[#F5F5F2] font-semibold text-xs rounded-xl transition-colors flex items-center gap-1.5"
            >
              <ArrowRight className="w-4 h-4 text-[#2D5A43] dark:text-[#8BB79A]" /> Go to Admin Console
            </Link>
          )}
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
