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
  Sun,
  Moon,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { NotificationDrawer } from './NotificationDrawer';
import { UserRole } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import { springTransition } from '../utils/motion';

export const Navbar: React.FC = () => {
  const { currentUser, switchRole, logout, notifications, theme, toggleTheme } = useApp();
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

  // Determine logo navigation target based on authentication state and role
  const getLogoDestination = (): string => {
    if (!currentUser) return '/';
    switch (currentUser.role) {
      case 'staff':
        return '/staff';
      case 'admin':
        return '/admin';
      case 'student':
      default:
        return '/dashboard';
    }
  };

  const isHomePage = location.pathname === '/';
  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';
  const isHelpPage = location.pathname === '/help' || location.pathname.startsWith('/help/');
  const hideSearchBar = isHomePage || isAuthPage || isHelpPage;

  const navLinks = [
    // Dynamic Role-specific Home Tab
    ...(currentUser?.role === 'student'
      ? [
          {
            to: '/dashboard',
            label: 'Student Dashboard',
            icon: <LayoutDashboard className="w-3.5 h-3.5" />,
            badge: '1 Alert',
          },
        ]
      : []),
    ...(currentUser?.role === 'staff'
      ? [
          {
            to: '/staff',
            label: 'Staff Custody Terminal',
            icon: <Shield className="w-3.5 h-3.5" />,
          },
        ]
      : []),
    ...(currentUser?.role === 'admin'
      ? [
          {
            to: '/admin',
            label: 'Admin Console',
            icon: <Settings className="w-3.5 h-3.5" />,
          },
        ]
      : []),
    // Public Portal tab for unauthenticated visitors
    ...(!currentUser
      ? [
          {
            to: '/',
            label: 'Public Portal',
            icon: <Globe className="w-3.5 h-3.5" />,
          },
        ]
      : []),
    {
      to: '/search',
      label: "Find What's Missing",
      icon: <Search className="w-3.5 h-3.5" />,
    },
    ...(currentUser?.role === 'student'
      ? [
          {
            to: '/smart-match',
            label: 'Smart Match Center',
            icon: <Sparkles className="w-3.5 h-3.5" />,
            ping: true,
          },
          {
            to: '/report',
            label: 'Report an Item',
            icon: <PlusCircle className="w-3.5 h-3.5" />,
          },
          {
            to: '/my-reports',
            label: 'My Claims & Reports',
            icon: <ClipboardList className="w-3.5 h-3.5" />,
          },
        ]
      : []),
    ...(currentUser?.role === 'staff'
      ? [
          {
            to: '/report?mode=found',
            label: 'Intake Found Item',
            icon: <PlusCircle className="w-3.5 h-3.5" />,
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
      <header className="w-full sticky top-0 z-40 px-4 sm:px-6 md:px-8 bg-[#FBFBFD]/85 dark:bg-[#171918]/85 backdrop-blur-xl border-b border-black/[0.06] dark:border-white/[0.08] text-[#1D1D1F] dark:text-[#F5F5F2] transition-colors duration-200">
        <div className="max-w-[1280px] mx-auto flex items-center justify-between h-16 gap-4">
          {/* Brand */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 text-[#6E6E73] dark:text-[#A6AAA6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F2] rounded-xl hover:bg-black/[0.04] dark:hover:bg-white/[0.08] transition-colors"
              aria-label="Toggle Navigation Menu"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <Link to={getLogoDestination()} className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-xl bg-[#1D1D1F] dark:bg-[#202321] text-white flex items-center justify-center shadow-xs border border-transparent dark:border-white/[0.08] group-hover:scale-[1.02] transition-transform duration-200">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div className="leading-tight">
                <div className="text-[15px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F2] flex items-center gap-1.5 tracking-tight">
                  <span>CampusLost</span>
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded-full bg-[#EAF2ED] dark:bg-[#1E3325] text-[#2D5A43] dark:text-[#8BB79A] text-[10px] font-medium border border-[#D1E2D7] dark:border-[#8BB79A]/20">
                    EEC
                  </span>
                </div>
                <p className="text-[11px] text-[#86868B] dark:text-[#A6AAA6] hidden sm:block font-normal">
                  Easwari Engineering College
                </p>
              </div>
            </Link>
          </div>

          {/* Search bar (hidden on Public Portal, Sign In, and Help pages) */}
          {!hideSearchBar && (
            <form onSubmit={handleSearchSubmit} className="flex-1 max-w-sm hidden md:block">
              <div className="relative flex items-center">
                <Search className="absolute left-3.5 text-[#86868B] dark:text-[#7A7F7A] w-3.5 h-3.5" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-11 py-1.5 bg-[#F5F5F7] dark:bg-[#292D2A] hover:bg-[#EFEFEF] dark:hover:bg-[#343834] focus:bg-white dark:focus:bg-[#202321] border border-black/[0.06] dark:border-white/[0.08] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] focus:ring-2 focus:ring-[#2D5A43]/15 dark:focus:ring-[#8BB79A]/20 rounded-full text-xs text-[#1D1D1F] dark:text-[#F5F5F2] transition-all placeholder:text-[#86868B] dark:placeholder:text-[#7A7F7A] outline-hidden"
                  placeholder="Search calculators, cards, keys..."
                  type="text"
                />
                <kbd className="absolute right-3 px-1.5 py-0.5 text-[9px] font-mono text-[#86868B] dark:text-[#A6AAA6] bg-white dark:bg-[#202321] border border-black/[0.08] dark:border-white/[0.08] rounded-md pointer-events-none shadow-xs">
                  ↵
                </kbd>
              </div>
            </form>
          )}

          {/* Trailing actions */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <Link
              to="/report"
              className="bg-[#2D5A43] dark:bg-[#8BB79A] hover:bg-[#234634] dark:hover:bg-[#78A487] text-white dark:text-[#171918] text-xs font-semibold px-3.5 py-1.5 rounded-full flex items-center gap-1.5 shadow-xs transition-all duration-150 active:scale-[0.98]"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Report Item</span>
            </Link>

            {/* Notification button (visible when logged in) */}
            {currentUser && (
              <button
                onClick={() => setIsNotifOpen(true)}
                className="relative p-2 text-[#6E6E73] dark:text-[#A6AAA6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F2] hover:bg-black/[0.04] dark:hover:bg-white/[0.08] rounded-full transition-colors cursor-pointer"
                title="Notifications"
                aria-label="View notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-3.5 h-3.5 bg-[#A82828] text-white text-[9px] rounded-full flex items-center justify-center font-bold">
                    {unreadCount}
                  </span>
                )}
              </button>
            )}

            <Link
              to="/help"
              className="p-2 text-[#6E6E73] dark:text-[#A6AAA6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F2] hover:bg-black/[0.04] dark:hover:bg-white/[0.08] rounded-full transition-colors hidden sm:flex"
              title="Help & Safety"
              aria-label="Help and safety guide"
            >
              <HelpCircle className="w-4 h-4" />
            </Link>

            {/* Sun / Moon Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 text-[#6E6E73] dark:text-[#A6AAA6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F2] hover:bg-black/[0.04] dark:hover:bg-white/[0.08] rounded-full transition-colors cursor-pointer"
              aria-label={theme === 'dark' ? "Switch to light mode" : "Switch to dark mode"}
              title={theme === 'dark' ? "Switch to light mode" : "Switch to dark mode"}
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-[#8BB79A]" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            <div className="h-4 w-px bg-black/[0.08] dark:bg-white/[0.08] mx-0.5 hidden sm:block"></div>

            {/* Role Switcher & Profile Dropdown / Sign In button */}
            {currentUser ? (
              <div className="relative">
                <button
                  onClick={() => setIsRoleMenuOpen(!isRoleMenuOpen)}
                  className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#F5F5F7] dark:bg-[#292D2A] hover:bg-[#EFEFEF] dark:hover:bg-[#343834] border border-black/[0.06] dark:border-white/[0.08] transition-all text-left cursor-pointer"
                  aria-expanded={isRoleMenuOpen}
                  aria-haspopup="true"
                >
                  <div className="w-6 h-6 rounded-full bg-[#1D1D1F] dark:bg-[#343834] text-white flex items-center justify-center font-medium text-[11px]">
                    {currentUser.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')
                      .substring(0, 2)}
                  </div>
                  <div className="hidden xl:block leading-tight text-left">
                    <div className="text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F2] flex items-center gap-1">
                      {currentUser.name.split(' ')[0]}
                      <CheckCircle2 className="w-3 h-3 text-[#2D5A43] dark:text-[#8BB79A]" />
                    </div>
                    <div className="text-[10px] text-[#86868B] dark:text-[#A6AAA6] capitalize">
                      {currentUser.role}
                    </div>
                  </div>
                  <ChevronDown className="w-3 h-3 text-[#86868B] dark:text-[#A6AAA6]" />
                </button>

                {/* Role switch menu */}
                <AnimatePresence>
                  {isRoleMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.98 }}
                      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute right-0 mt-2 w-72 bg-white/95 dark:bg-[#202321]/95 backdrop-blur-xl border border-black/[0.08] dark:border-white/[0.08] rounded-2xl shadow-[0_12px_36px_rgba(0,0,0,0.1)] p-2 z-50 text-[#1D1D1F] dark:text-[#F5F5F2]"
                    >
                      {currentUser.isDemo ? (
                        <>
                          <div className="px-3 py-2 border-b border-black/[0.06] dark:border-white/[0.08]">
                            <p className="text-[10px] font-semibold text-[#86868B] dark:text-[#A6AAA6] uppercase tracking-wider">
                              Demo Role Switcher
                            </p>
                            <p className="text-xs text-[#1D1D1F] dark:text-[#F5F5F2] mt-0.5 font-medium">
                              Switch perspectives instantly:
                            </p>
                          </div>

                          <div className="py-1 space-y-1">
                            <button
                              onClick={() => handleRoleSelect('student')}
                              className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between transition-colors cursor-pointer ${
                                currentUser.role === 'student'
                                  ? 'bg-[#EAF2ED] dark:bg-[#1E3325] text-[#2D5A43] dark:text-[#8BB79A] font-medium'
                                  : 'hover:bg-[#F5F5F7] dark:hover:bg-[#292D2A] text-[#1D1D1F] dark:text-[#F5F5F2]'
                              }`}
                            >
                              <div>
                                <div className="font-medium">Student Account</div>
                                <div className={`text-[11px] ${currentUser.role === 'student' ? 'text-[#2D5A43] dark:text-[#8BB79A]' : 'text-[#86868B] dark:text-[#A6AAA6]'}`}>
                                  Aditya R. (CSE Dept Year III)
                                </div>
                              </div>
                              {currentUser.role === 'student' && <UserCheck className="w-4 h-4 text-[#2D5A43] dark:text-[#8BB79A]" />}
                            </button>

                            <button
                              onClick={() => handleRoleSelect('staff')}
                              className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between transition-colors cursor-pointer ${
                                currentUser.role === 'staff'
                                  ? 'bg-[#EAF2ED] dark:bg-[#1E3325] text-[#2D5A43] dark:text-[#8BB79A] font-medium'
                                  : 'hover:bg-[#F5F5F7] dark:hover:bg-[#292D2A] text-[#1D1D1F] dark:text-[#F5F5F2]'
                              }`}
                            >
                              <div>
                                <div className="font-medium">Staff Custody Officer</div>
                                <div className={`text-[11px] ${currentUser.role === 'staff' ? 'text-[#2D5A43] dark:text-[#8BB79A]' : 'text-[#86868B] dark:text-[#A6AAA6]'}`}>
                                  P. Sundaram (Admin Rm 104)
                                </div>
                              </div>
                              {currentUser.role === 'staff' && <UserCheck className="w-4 h-4 text-[#2D5A43] dark:text-[#8BB79A]" />}
                            </button>

                            <button
                              onClick={() => handleRoleSelect('admin')}
                              className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between transition-colors cursor-pointer ${
                                currentUser.role === 'admin'
                                  ? 'bg-[#EAF2ED] dark:bg-[#1E3325] text-[#2D5A43] dark:text-[#8BB79A] font-medium'
                                  : 'hover:bg-[#F5F5F7] dark:hover:bg-[#292D2A] text-[#1D1D1F] dark:text-[#F5F5F2]'
                              }`}
                            >
                              <div>
                                <div className="font-medium">Campus Administrator</div>
                                <div className={`text-[11px] ${currentUser.role === 'admin' ? 'text-[#2D5A43] dark:text-[#8BB79A]' : 'text-[#86868B] dark:text-[#A6AAA6]'}`}>
                                  Dr. K. Senthil Nathan (Dean/IT)
                                </div>
                              </div>
                              {currentUser.role === 'admin' && <UserCheck className="w-4 h-4 text-[#2D5A43] dark:text-[#8BB79A]" />}
                            </button>
                          </div>
                        </>
                      ) : (
                        <div className="px-3 py-2.5 border-b border-black/[0.06] dark:border-white/[0.08] space-y-1">
                          <p className="text-[10px] font-semibold text-[#2D5A43] dark:text-[#8BB79A] uppercase tracking-wider">
                            Verified User Profile
                          </p>
                          <p className="text-xs font-semibold text-[#1D1D1F] dark:text-[#F5F5F2] truncate">
                            {currentUser.name}
                          </p>
                          <p className="text-[11px] text-[#6E6E73] dark:text-[#A6AAA6] truncate">
                            {currentUser.email}
                          </p>
                          {currentUser.rollNumber && (
                            <p className="text-[10px] font-mono text-[#86868B] dark:text-[#A6AAA6]">
                              ID / Roll: {currentUser.rollNumber}
                            </p>
                          )}
                          <div className="pt-1">
                            <span className="inline-block px-2 py-0.5 rounded-full bg-[#EAF2ED] dark:bg-[#1E3325] text-[#2D5A43] dark:text-[#8BB79A] text-[10px] font-medium capitalize">
                              Role: {currentUser.role}
                            </span>
                          </div>
                        </div>
                      )}

                      <div className="pt-2 border-t border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between px-2">
                        <Link
                          to="/profile"
                          onClick={() => setIsRoleMenuOpen(false)}
                          className="text-xs text-[#2D5A43] dark:text-[#8BB79A] hover:underline font-medium"
                        >
                          Profile &amp; Settings
                        </Link>

                        <button
                          onClick={handleSignOut}
                          className="text-xs text-[#A82828] dark:text-[#F87171] hover:underline font-medium flex items-center gap-1 cursor-pointer"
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
                className="px-3.5 py-1.5 bg-[#1D1D1F] dark:bg-[#F5F5F2] hover:bg-[#333336] dark:hover:bg-white text-white dark:text-[#171918] text-xs font-medium rounded-full flex items-center gap-1.5 transition-all shadow-xs"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </Link>
            )}
          </div>
        </div>

        {/* Primary horizontal navigation tabs */}
        <nav
          aria-label="CampusLost Primary Views"
          className="max-w-[1280px] mx-auto hidden lg:flex items-center space-x-1 border-t border-black/[0.05] dark:border-white/[0.06] py-1.5 relative overflow-x-auto"
        >
          {navLinks.map((link) => {
            const isActive = location.pathname === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`relative px-3 py-1.5 rounded-full flex items-center gap-2 whitespace-nowrap text-xs transition-colors ${
                  isActive
                    ? 'text-[#1D1D1F] dark:text-[#F5F5F2] font-semibold bg-[#F5F5F7] dark:bg-[#292D2A]'
                    : 'text-[#6E6E73] dark:text-[#A6AAA6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F2] hover:bg-black/[0.03] dark:hover:bg-white/[0.05]'
                }`}
              >
                {link.icon}
                <span>{link.label}</span>
                {link.badge && (
                  <span className="bg-[#EAF2ED] dark:bg-[#1E3325] text-[#2D5A43] dark:text-[#8BB79A] text-[10px] px-1.5 py-0.2 rounded-full font-medium">
                    {link.badge}
                  </span>
                )}
                {link.ping && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2D5A43] dark:bg-[#8BB79A]"></span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Mobile menu collapsible */}
        {isMobileMenuOpen && (
          <div className="lg:hidden border-t border-black/[0.06] dark:border-white/[0.08] py-3 space-y-1 bg-[#FBFBFD] dark:bg-[#171918]">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                  location.pathname === link.to
                    ? 'bg-[#EAF2ED] dark:bg-[#1E3325] text-[#2D5A43] dark:text-[#8BB79A] font-semibold'
                    : 'text-[#6E6E73] dark:text-[#A6AAA6] hover:bg-black/[0.03] dark:hover:bg-white/[0.05] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F2]'
                }`}
              >
                {link.icon}
                <span>{link.label}</span>
                {link.badge && (
                  <span className="ml-auto bg-[#EAF2ED] dark:bg-[#1E3325] text-[#2D5A43] dark:text-[#8BB79A] text-[10px] px-1.5 py-0.5 rounded-full font-medium">
                    {link.badge}
                  </span>
                )}
              </Link>
            ))}

            <div className="px-3 py-2 flex items-center justify-between border-t border-black/[0.06] dark:border-white/[0.08] pt-2">
              <span className="text-xs text-[#6E6E73] dark:text-[#A6AAA6] font-medium">Theme Appearance</span>
              <button
                onClick={toggleTheme}
                className="px-3 py-1 bg-[#F5F5F7] dark:bg-[#292D2A] text-xs font-semibold rounded-full border border-black/[0.06] dark:border-white/[0.08] text-[#1D1D1F] dark:text-[#F5F5F2] flex items-center gap-1.5 cursor-pointer"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="w-3.5 h-3.5 text-[#8BB79A]" />
                    <span>Light Mode</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5 text-[#6E6E73]" />
                    <span>Dark Mode</span>
                  </>
                )}
              </button>
            </div>

            <div className="pt-2 border-t border-black/[0.06] dark:border-white/[0.08]">
              {currentUser ? (
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    handleSignOut();
                  }}
                  className="w-full text-left flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-[#A82828] dark:text-[#F87171] hover:bg-[#FDF0F0] dark:hover:bg-[#2E1E1E]"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out ({currentUser.name})</span>
                </button>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium bg-[#1D1D1F] dark:bg-[#F5F5F2] text-white dark:text-[#171918]"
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
