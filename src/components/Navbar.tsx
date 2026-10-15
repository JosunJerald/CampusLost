import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  Search,
  PlusCircle,
  Bell,
  HelpCircle,
  CheckCircle2,
  ChevronDown,
  LayoutDashboard,
  Globe,
  Sparkles,
  ClipboardList,
  Shield,
  Settings,
  Menu,
  X,
  UserCheck,
  LogOut,
  LogIn,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { NotificationDrawer } from './NotificationDrawer';
import { UserRole } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import { springTransition } from '../utils/motion';

export const Navbar: React.FC = () => {
  const { currentUser, switchRole, logout, notifications } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isRoleMenuOpen, setIsRoleMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const unreadCount = currentUser
    ? notifications.filter((n) => (n.userId === currentUser.id || n.userId === 'all') && !n.read).length
    : 0;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/search');
    }
  };

  const handleSignOut = () => {
    setIsRoleMenuOpen(false);
    logout();
    navigate('/login');
  };

  const isHomePage = location.pathname === '/';
  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';
  const hideSearchBar = isHomePage || isAuthPage;

  const navLinks = [
    // Dynamic Role-specific Home Tab
    ...(currentUser?.role === 'student'
      ? [
          {
            to: '/dashboard',
            label: 'Student Dashboard',
            icon: <LayoutDashboard className="w-4 h-4 text-[#2563EB]" />,
            badge: '1 Alert',
          },
        ]
      : []),
    ...(currentUser?.role === 'staff'
      ? [
          {
            to: '/staff',
            label: 'Staff Custody Terminal',
            icon: <Shield className="w-4 h-4 text-[#2563EB]" />,
          },
        ]
      : []),
    ...(currentUser?.role === 'admin'
      ? [
          {
            to: '/admin',
            label: 'Admin Console',
            icon: <Settings className="w-4 h-4 text-amber-600" />,
          },
        ]
      : []),
    // Only visible on the home / main landing page for non-logged-in visitors
    ...(isHomePage && !currentUser
      ? [
          {
            to: '/',
            label: 'Public Portal',
            icon: <Globe className="w-4 h-4 text-[#2563EB]" />,
          },
        ]
      : []),
    {
      to: '/search',
      label: "Find What's Missing",
      icon: <Search className="w-4 h-4 text-[#2563EB]" />,
    },
    ...(currentUser
      ? [
          {
            to: '/smart-match',
            label: 'Smart Match Center',
            icon: <Sparkles className="w-4 h-4 text-[#2563EB]" />,
            ping: true,
          },
          {
            to: '/report',
            label: 'Report an Item',
            icon: <PlusCircle className="w-4 h-4 text-[#2563EB]" />,
          },
          {
            to: '/my-reports',
            label: 'My Claims & Reports',
            icon: <ClipboardList className="w-4 h-4 text-[#2563EB]" />,
          },
        ]
      : []),
  ];

  const handleRoleSelect = (role: UserRole) => {
    switchRole(role);
    setIsRoleMenuOpen(false);
    if (role === 'staff') navigate('/staff');
    else if (role === 'admin') navigate('/admin');
    else navigate('/dashboard');
  };

  return (
    <>
      <header className="w-full sticky top-0 z-40 px-4 md:px-8 border-b border-[#1E3663] bg-[#101F3C] text-white shadow-md">
        <div className="max-w-[1360px] mx-auto flex items-center justify-between h-16 gap-4">
          {/* Brand */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 text-slate-300 hover:text-white rounded-xl hover:bg-[#1A2F57]"
              aria-label="Toggle Navigation Menu"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <Link to="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-xl bg-[#2563EB] text-white flex items-center justify-center shadow-md shadow-blue-900/40 group-hover:scale-105 transition-transform duration-200">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <div className="text-lg font-bold text-white flex items-center gap-1.5 leading-none">
                  <span>Campus<span className="text-[#60A5FA]">Lost</span></span>
                  <span className="inline-flex items-center justify-center px-1.5 py-0.5 rounded-full bg-[#1E3663] border border-[#2563EB]/40 text-[#93C5FD] text-[10px] font-bold">
                    EEC
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-0.5 hidden sm:block">
                  Lost something? Let's bring it back.
                </p>
              </div>
            </Link>
          </div>

          {/* Search bar (hidden on Public Portal & Sign In pages) */}
          {!hideSearchBar && (
            <form onSubmit={handleSearchSubmit} className="flex-1 max-w-md hidden md:block">
              <div className="relative flex items-center">
                <Search className="absolute left-3.5 text-slate-400 w-4 h-4" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-12 py-2 bg-[#142546] hover:bg-[#1A2F57] border border-[#233F73] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/30 rounded-xl text-xs text-white transition-all placeholder:text-slate-400"
                  placeholder="Search calculators, ID cards, lab keys, earbuds, bottles..."
                  type="text"
                />
                <kbd className="absolute right-3 px-1.5 py-0.5 text-[10px] font-mono text-slate-300 bg-[#101F3C] border border-[#233F73] rounded pointer-events-none">
                  Enter
                </kbd>
              </div>
            </form>
          )}

          {/* Trailing actions */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              to="/report"
              className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold px-3 sm:px-4 py-2 rounded-xl flex items-center gap-1.5 shadow-sm transition-all duration-150 active:scale-[0.98]"
            >
              <PlusCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Report Lost/Found</span>
            </Link>

            {/* Notification button (visible when logged in) */}
            {currentUser && (
              <button
                onClick={() => setIsNotifOpen(true)}
                className="relative p-2 text-slate-300 hover:text-white hover:bg-[#1A2F57] rounded-xl transition-colors"
                title="Campus Match & Custody Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-[#EF4444] text-white text-[10px] rounded-full flex items-center justify-center font-bold shadow-sm">
                    {unreadCount}
                  </span>
                )}
              </button>
            )}

            <Link
              to="/help"
              className="p-2 text-slate-300 hover:text-white hover:bg-[#1A2F57] rounded-xl transition-colors hidden sm:flex"
              title="Custodian Regulations & Help"
            >
              <HelpCircle className="w-5 h-5" />
            </Link>

            <div className="h-6 w-px bg-[#1E3663] mx-0.5 hidden sm:block"></div>

            {/* Role Switcher & Profile Dropdown / Sign In button */}
            {currentUser ? (
              <div className="relative">
                <button
                  onClick={() => setIsRoleMenuOpen(!isRoleMenuOpen)}
                  className="flex items-center gap-2 p-1 sm:px-2.5 sm:py-1.5 rounded-xl bg-[#142546] border border-[#233F73] hover:bg-[#1A2F57] transition-all group text-left"
                  aria-expanded={isRoleMenuOpen}
                  aria-haspopup="true"
                >
                  <div className="w-8 h-8 rounded-full ring-2 ring-[#2563EB]/50 overflow-hidden bg-[#2563EB]/30 flex items-center justify-center font-bold text-white text-xs">
                    {currentUser.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')
                      .substring(0, 2)}
                  </div>
                  <div className="hidden xl:block leading-tight">
                    <div className="text-xs font-semibold text-white group-hover:text-[#93C5FD] transition-colors flex items-center gap-1">
                      {currentUser.name}
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#34D399]" />
                    </div>
                    <div className="text-[11px] text-slate-300 capitalize">
                      {currentUser.role} Demo Mode
                    </div>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {/* Role switch menu */}
                <AnimatePresence>
                  {isRoleMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.95 }}
                      transition={springTransition}
                      className="absolute right-0 mt-2 w-72 bg-white border border-[#E2E8F0] rounded-2xl shadow-xl p-2 z-50"
                    >
                      <div className="px-3 py-2 border-b border-[#E2E8F0]">
                        <p className="text-[11px] font-semibold text-[#2563EB] uppercase tracking-wider">
                          Demo Role Switcher
                        </p>
                        <p className="text-xs text-[#64748B] mt-0.5">
                          Explore CampusLost perspectives:
                        </p>
                      </div>

                      <div className="py-1 space-y-1">
                        <button
                          onClick={() => handleRoleSelect('student')}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between transition-colors cursor-pointer ${
                            currentUser.role === 'student'
                              ? 'bg-[#EFF6FF] text-[#1E40AF] font-semibold border border-[#BFDBFE]'
                              : 'hover:bg-slate-50 text-[#0F172A]'
                          }`}
                        >
                          <div>
                            <div className="font-semibold">Student Account</div>
                            <div className={`text-[11px] ${currentUser.role === 'student' ? 'text-[#2563EB]' : 'text-[#64748B]'}`}>
                              Aditya R. (CSE Dept Year III)
                            </div>
                          </div>
                          {currentUser.role === 'student' && <UserCheck className="w-4 h-4 text-[#2563EB]" />}
                        </button>

                        <button
                          onClick={() => handleRoleSelect('staff')}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between transition-colors cursor-pointer ${
                            currentUser.role === 'staff'
                              ? 'bg-[#EFF6FF] text-[#1E40AF] font-semibold border border-[#BFDBFE]'
                              : 'hover:bg-slate-50 text-[#0F172A]'
                          }`}
                        >
                          <div>
                            <div className="font-semibold">Staff Custody Officer</div>
                            <div className={`text-[11px] ${currentUser.role === 'staff' ? 'text-[#2563EB]' : 'text-[#64748B]'}`}>
                              P. Sundaram (Admin Rm 104)
                            </div>
                          </div>
                          {currentUser.role === 'staff' && <UserCheck className="w-4 h-4 text-[#2563EB]" />}
                        </button>

                        <button
                          onClick={() => handleRoleSelect('admin')}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between transition-colors cursor-pointer ${
                            currentUser.role === 'admin'
                              ? 'bg-[#EFF6FF] text-[#1E40AF] font-semibold border border-[#BFDBFE]'
                              : 'hover:bg-slate-50 text-[#0F172A]'
                          }`}
                        >
                          <div>
                            <div className="font-semibold">Campus Administrator</div>
                            <div className={`text-[11px] ${currentUser.role === 'admin' ? 'text-[#2563EB]' : 'text-[#64748B]'}`}>
                              Dr. K. Senthil Nathan (Dean/IT)
                            </div>
                          </div>
                          {currentUser.role === 'admin' && <UserCheck className="w-4 h-4 text-[#2563EB]" />}
                        </button>
                      </div>

                      <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-between px-2">
                        <Link
                          to="/profile"
                          onClick={() => setIsRoleMenuOpen(false)}
                          className="text-xs text-[#2563EB] hover:text-[#1D4ED8] hover:underline font-medium"
                        >
                          Profile &amp; Settings
                        </Link>

                        <button
                          onClick={handleSignOut}
                          className="text-xs text-[#B91C1C] hover:text-red-700 hover:underline font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <LogOut className="w-3.5 h-3.5" /> Sign Out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link
                to="/login"
                className="px-4 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 shadow-sm transition-all"
              >
                <LogIn className="w-4 h-4" />
                <span>Sign In</span>
              </Link>
            )}
          </div>
        </div>

        {/* Primary horizontal navigation tabs */}
        <nav
          aria-label="CampusLost Primary Views"
          className="max-w-[1360px] mx-auto hidden lg:flex items-center space-x-1 sm:space-x-4 overflow-x-auto border-t border-[#1E3663] pt-1 relative"
        >
          {navLinks.map((link) => {
            const isActive = location.pathname === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`relative py-2.5 px-3 flex items-center gap-2 whitespace-nowrap text-xs font-semibold transition-colors ${
                  isActive
                    ? 'text-white font-bold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="navTabIndicator"
                    transition={springTransition}
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#38BDF8]"
                  />
                )}
                {link.icon}
                <span>{link.label}</span>
                {link.badge && (
                  <span className="bg-[#2563EB] text-white text-[10px] px-1.5 py-0.2 rounded-full font-bold shadow-sm">
                    {link.badge}
                  </span>
                )}
                {link.ping && (
                  <span className="w-2 h-2 rounded-full bg-[#38BDF8] animate-ping"></span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Mobile menu collapsible */}
        {isMobileMenuOpen && (
          <div className="lg:hidden border-t border-[#1E3663] py-3 space-y-1 bg-[#101F3C]">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                  location.pathname === link.to
                    ? 'bg-[#2563EB] text-white font-semibold'
                    : 'text-slate-300 hover:bg-[#1A2F57] hover:text-white'
                }`}
              >
                {link.icon}
                <span>{link.label}</span>
                {link.badge && (
                  <span className="ml-auto bg-[#2563EB] text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold">
                    {link.badge}
                  </span>
                )}
              </Link>
            ))}

            <div className="pt-2 border-t border-[#1E3663]">
              {currentUser ? (
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    handleSignOut();
                  }}
                  className="w-full text-left flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-rose-300 hover:bg-rose-500/20"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out ({currentUser.name})</span>
                </button>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold bg-[#2563EB] text-white"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Sign In to CampusLost</span>
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Notifications Drawer */}
      <NotificationDrawer isOpen={isNotifOpen} onClose={() => setIsNotifOpen(false)} />
    </>
  );
};
