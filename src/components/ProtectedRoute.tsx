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

    return (
      <div className="max-w-2xl mx-auto my-8 p-6 sm:p-8 bg-surface-container-lowest border border-outline-variant rounded-3xl shadow-sm space-y-5 animate-in fade-in duration-150">
        <div className="flex items-center gap-3 text-amber-800 bg-amber-50 p-4 rounded-2xl border border-amber-200">
          <ShieldAlert className="w-6 h-6 shrink-0 text-amber-600" />
          <div>
            <h2 className="text-sm font-bold text-amber-950">
              Demonstration Role Notice: Restricted Route
            </h2>
            <p className="text-xs text-amber-900 mt-0.5">
              This section is configured specifically for <strong>{roleLabels[targetRole]}</strong> accounts.
            </p>
          </div>
        </div>

        <div className="space-y-3 text-xs text-on-surface-variant leading-relaxed">
          <p>
            You are currently browsing as <strong>{currentUser.name}</strong> under the active demonstration role of{' '}
            <span className="capitalize font-bold text-on-surface">"{currentUser.role}"</span>.
          </p>
          <p>
            Because CampusLost is an independent frontend demonstration, you can switch your active demo persona with one click to explore this dashboard, or return to your designated role workspace.
          </p>
          <div className="p-3 bg-surface-container-low rounded-xl text-[11px] text-outline border border-outline-variant/60">
            <strong>Demonstration Guard Notice:</strong> This client-side check prevents accidental workflow confusion across demo personas. In a production deployment, access would be authorized server-side.
          </div>
        </div>

        <div className="pt-2 flex flex-wrap items-center gap-3">
          <button
            onClick={() => switchRole(targetRole)}
            className="px-4 py-2.5 bg-primary-container hover:bg-primary text-on-primary font-bold text-xs rounded-xl shadow-sm flex items-center gap-2 transition-all active:scale-[0.98]"
          >
            <UserCheck className="w-4 h-4" />
            Switch Demo Role to {roleLabels[targetRole]}
          </button>

          {currentUser.role === 'student' && (
            <Link
              to="/dashboard"
              className="px-4 py-2.5 border border-outline-variant hover:bg-surface-container text-on-surface font-semibold text-xs rounded-xl transition-colors flex items-center gap-1.5"
            >
              <Home className="w-4 h-4 text-outline" /> Return to Student Dashboard
            </Link>
          )}

          {currentUser.role === 'staff' && (
            <Link
              to="/staff"
              className="px-4 py-2.5 border border-outline-variant hover:bg-surface-container text-on-surface font-semibold text-xs rounded-xl transition-colors flex items-center gap-1.5"
            >
              <Home className="w-4 h-4 text-outline" /> Return to Staff Terminal
            </Link>
          )}

          {currentUser.role === 'admin' && (
            <Link
              to="/admin"
              className="px-4 py-2.5 border border-outline-variant hover:bg-surface-container text-on-surface font-semibold text-xs rounded-xl transition-colors flex items-center gap-1.5"
            >
              <Home className="w-4 h-4 text-outline" /> Return to Admin Console
            </Link>
          )}
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
