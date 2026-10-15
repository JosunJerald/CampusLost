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
            icon: <LayoutDashboard className="w-4 h-4 text-[#8B5CF6]" />,
            badge: '1 Alert',
          },
        ]
      : []),
    ...(currentUser?.role === 'staff'
      ? [
          {
            to: '/staff',
            label: 'Staff Custody Terminal',
            icon: <Shield className="w-4 h-4 text-[#22D3EE]" />,
          },
        ]
      : []),
    ...(currentUser?.role === 'admin'
      ? [
          {
            to: '/admin',
            label: 'Admin Console',
            icon: <Settings className="w-4 h-4 text-[#FBBF24]" />,
          },
        ]
      : []),
    // Only visible on the home / main landing page for non-logged-in visitors
    ...(isHomePage && !currentUser
      ? [
          {
            to: '/',
            label: 'Public Portal',
            icon: <Globe className="w-4 h-4" />,
          },
        ]
      : []),
    {
      to: '/search',
      label: "Find What's Missing",
      icon: <Search className="w-4 h-4 text-[#22D3EE]" />,
    },
    ...(currentUser
      ? [
          {
            to: '/smart-match',
            label: 'Smart Match Center',
            icon: <Sparkles className="w-4 h-4 text-[#8B5CF6]" />,
            ping: true,
          },
          {
            to: '/report',
            label: 'Report an Item',
            icon: <PlusCircle className="w-4 h-4 text-[#22D3EE]" />,
          },
          {
            to: '/my-reports',
            label: 'My Claims & Reports',
            icon: <ClipboardList className="w-4 h-4" />,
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
      <header className="w-full sticky top-0 z-40 px-4 md:px-8 border-b border-[#29324C] bg-[#0B1020]/95 backdrop-blur-md shadow-lg shadow-black/20">
        <div className="max-w-[1360px] mx-auto flex items-center justify-between h-16 gap-4">
          {/* Brand */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 text-[#A7B2CE] hover:text-[#F5F7FF] rounded-xl hover:bg-[#1B2540]"
              aria-label="Toggle Navigation Menu"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <Link to="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-xl bg-[#8B5CF6] text-white flex items-center justify-center shadow-lg shadow-violet-950/40 group-hover:scale-105 transition-transform duration-200">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <div className="text-lg font-bold text-[#F5F7FF] flex items-center gap-1.5 leading-none">
                  <span>Campus<span className="text-[#8B5CF6]">Lost</span></span>
                  <span className="inline-flex items-center justify-center px-1.5 py-0.5 rounded-full bg-[#22D3EE]/15 border border-[#22D3EE]/30 text-[#22D3EE] text-[10px] font-bold">
                    EEC
                  </span>
                </div>
                <p className="text-xs text-[#A7B2CE] mt-0.5 hidden sm:block">
                  Lost something? Let's bring it back.
                </p>
              </div>
            </Link>
          </div>

          {/* Search bar (hidden on Public Portal & Sign In pages) */}
          {!hideSearchBar && (
            <form onSubmit={handleSearchSubmit} className="flex-1 max-w-md hidden md:block">
              <div className="relative flex items-center">
                <Search className="absolute left-3.5 text-[#627299] w-4 h-4" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-12 py-2 bg-[#151D32] hover:bg-[#1B2540] border border-[#29324C] focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/20 rounded-xl text-xs text-[#F5F7FF] transition-all placeholder:text-[#627299]"
                  placeholder="Search calculators, ID cards, lab keys, earbuds, bottles..."
                  type="text"
                />
                <kbd className="absolute right-3 px-1.5 py-0.5 text-[10px] font-mono text-[#A7B2CE] bg-[#1B2540] border border-[#29324C] rounded pointer-events-none">
                  Enter
                </kbd>
              </div>
            </form>
          )}

          {/* Trailing actions */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              to="/report"
              className="bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-xs font-semibold px-3 sm:px-4 py-2 rounded-xl flex items-center gap-1.5 shadow-md shadow-violet-950/40 hover:shadow-violet-900/60 transition-all duration-150 active:scale-[0.98]"
            >
              <PlusCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Report Lost/Found</span>
            </Link>

            {/* Notification button (visible when logged in) */}
            {currentUser && (
              <button
                onClick={() => setIsNotifOpen(true)}
                className="relative p-2 text-[#A7B2CE] hover:text-[#F5F7FF] hover:bg-[#1B2540] rounded-xl transition-colors"
                title="Campus Match & Custody Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-[#F87171] text-white text-[10px] rounded-full flex items-center justify-center font-bold shadow-[0_0_8px_rgba(248,113,113,0.7)]">
                    {unreadCount}
                  </span>
                )}
              </button>
            )}

            <Link
              to="/help"
              className="p-2 text-[#A7B2CE] hover:text-[#F5F7FF] hover:bg-[#1B2540] rounded-xl transition-colors hidden sm:flex"
              title="Custodian Regulations & Help"
            >
              <HelpCircle className="w-5 h-5" />
            </Link>

            <div className="h-6 w-px bg-[#29324C] mx-0.5 hidden sm:block"></div>

            {/* Role Switcher & Profile Dropdown / Sign In button */}
            {currentUser ? (
              <div className="relative">
                <button
                  onClick={() => setIsRoleMenuOpen(!isRoleMenuOpen)}
                  className="flex items-center gap-2 p-1 sm:px-2.5 sm:py-1.5 rounded-xl bg-[#151D32] border border-[#29324C] hover:border-[#8B5CF6]/50 hover:bg-[#1B2540] transition-all group text-left"
                  aria-expanded={isRoleMenuOpen}
                  aria-haspopup="true"
                >
                  <div className="w-8 h-8 rounded-full ring-2 ring-[#8B5CF6]/40 overflow-hidden bg-[#8B5CF6]/20 flex items-center justify-center font-bold text-[#C4B5FD] text-xs">
                    {currentUser.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')
                      .substring(0, 2)}
                  </div>
                  <div className="hidden xl:block leading-tight">
                    <div className="text-xs font-semibold text-[#F5F7FF] group-hover:text-[#8B5CF6] transition-colors flex items-center gap-1">
                      {currentUser.name}
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#34D399]" />
                    </div>
                    <div className="text-[11px] text-[#A7B2CE] capitalize">
                      {currentUser.role} Demo Mode
                    </div>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-[#627299]" />
                </button>

                {/* Role switch menu */}
                {isRoleMenuOpen && (
                  <div className="absolute right-0 mt-2 w-72 bg-[#151D32] border border-[#29324C] rounded-2xl shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                    <div className="px-3 py-2 border-b border-[#29324C]">
                      <p className="text-[11px] font-semibold text-[#22D3EE] uppercase tracking-wider">
                        Demo Role Switcher
                      </p>
                      <p className="text-xs text-[#A7B2CE] mt-0.5">
                        Explore CampusLost perspectives:
                      </p>
                    </div>

                    <div className="py-1 space-y-1">
                      <button
                        onClick={() => handleRoleSelect('student')}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between transition-colors ${
                          currentUser.role === 'student'
                            ? 'bg-[#8B5CF6] text-white font-semibold shadow-sm'
                            : 'hover:bg-[#1B2540] text-[#F5F7FF]'
                        }`}
                      >
                        <div>
                          <div className="font-semibold">Student Account</div>
                          <div className={`text-[11px] ${currentUser.role === 'student' ? 'text-violet-200' : 'text-[#A7B2CE]'}`}>
                            Aditya R. (CSE Dept Year III)
                          </div>
                        </div>
                        {currentUser.role === 'student' && <UserCheck className="w-4 h-4" />}
                      </button>

                      <button
                        onClick={() => handleRoleSelect('staff')}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between transition-colors ${
                          currentUser.role === 'staff'
                            ? 'bg-[#8B5CF6] text-white font-semibold shadow-sm'
                            : 'hover:bg-[#1B2540] text-[#F5F7FF]'
                        }`}
                      >
                        <div>
                          <div className="font-semibold">Staff Custody Officer</div>
                          <div className={`text-[11px] ${currentUser.role === 'staff' ? 'text-violet-200' : 'text-[#A7B2CE]'}`}>
                            P. Sundaram (Admin Rm 104)
                          </div>
                        </div>
                        {currentUser.role === 'staff' && <UserCheck className="w-4 h-4" />}
                      </button>

                      <button
                        onClick={() => handleRoleSelect('admin')}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between transition-colors ${
                          currentUser.role === 'admin'
                            ? 'bg-[#8B5CF6] text-white font-semibold shadow-sm'
                            : 'hover:bg-[#1B2540] text-[#F5F7FF]'
                        }`}
                      >
                        <div>
                          <div className="font-semibold">Campus Administrator</div>
                          <div className={`text-[11px] ${currentUser.role === 'admin' ? 'text-violet-200' : 'text-[#A7B2CE]'}`}>
                            Dr. K. Senthil Nathan (Dean/IT)
                          </div>
                        </div>
                        {currentUser.role === 'admin' && <UserCheck className="w-4 h-4" />}
                      </button>
                    </div>

                    <div className="pt-2 border-t border-[#29324C] flex items-center justify-between px-2">
                      <Link
                        to="/profile"
                        onClick={() => setIsRoleMenuOpen(false)}
                        className="text-xs text-[#8B5CF6] hover:text-[#A78BFA] hover:underline font-medium"
                      >
                        Profile &amp; Settings
                      </Link>

                      <button
                        onClick={handleSignOut}
                        className="text-xs text-[#F87171] hover:text-red-400 hover:underline font-semibold flex items-center gap-1"
                      >
                        <LogOut className="w-3.5 h-3.5" /> Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="px-4 py-2 bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 shadow-md shadow-violet-950/40 transition-all"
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
          className="max-w-[1360px] mx-auto hidden lg:flex items-center space-x-1 sm:space-x-4 overflow-x-auto border-t border-[#29324C] pt-1"
        >
          {navLinks.map((link) => {
            const isActive = location.pathname === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`py-2.5 px-3 flex items-center gap-2 whitespace-nowrap text-xs font-semibold transition-all border-b-2 ${
                  isActive
                    ? 'border-[#8B5CF6] text-[#8B5CF6] font-bold'
                    : 'border-transparent text-[#A7B2CE] hover:text-[#F5F7FF] hover:border-[#29324C]'
                }`}
              >
                {link.icon}
                <span>{link.label}</span>
                {link.badge && (
                  <span className="bg-[#8B5CF6] text-white text-[10px] px-1.5 py-0.2 rounded-full font-bold shadow-[0_0_8px_rgba(139,92,246,0.6)]">
                    {link.badge}
                  </span>
                )}
                {link.ping && (
                  <span className="w-2 h-2 rounded-full bg-[#8B5CF6] animate-ping"></span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Mobile menu collapsible */}
        {isMobileMenuOpen && (
          <div className="lg:hidden border-t border-[#29324C] py-3 space-y-1 bg-[#0B1020]">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                  location.pathname === link.to
                    ? 'bg-[#8B5CF6] text-white font-semibold'
                    : 'text-[#A7B2CE] hover:bg-[#1B2540] hover:text-[#F5F7FF]'
                }`}
              >
                {link.icon}
                <span>{link.label}</span>
                {link.badge && (
                  <span className="ml-auto bg-[#8B5CF6] text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold">
                    {link.badge}
                  </span>
                )}
              </Link>
            ))}

            <div className="pt-2 border-t border-[#29324C]">
              {currentUser ? (
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    handleSignOut();
                  }}
                  className="w-full text-left flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-[#F87171] hover:bg-rose-500/10"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out ({currentUser.name})</span>
                </button>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold bg-[#8B5CF6] text-white"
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
