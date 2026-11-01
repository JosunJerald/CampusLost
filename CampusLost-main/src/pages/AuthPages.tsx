import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  GraduationCap,
  Mail,
  Lock,
  Eye,
  EyeOff,
  CheckCircle,
  AlertCircle,
  Info,
  Shield,
  Key,
  Briefcase,
  Building,
  LogIn,
  BadgeCheck,
  Phone,
  User as UserIcon,
  Globe,
  Search,
  HelpCircle,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { authService } from '../services/authService';
import { storageService } from '../services/storageService';

export const AuthPages: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { setCurrentUser } = useApp();

  const modeParam = searchParams.get('mode') || 'signin';
  const roleParam = searchParams.get('role'); // 'student' | 'staff' | 'admin'

  // Map to active tab: 'signin' | 'student' | 'staff' | 'admin' | 'forgot' | 'reset'
  const getActiveTab = (): 'signin' | 'student' | 'staff' | 'admin' | 'forgot' | 'reset' => {
    if (modeParam === 'forgot') return 'forgot';
    if (modeParam === 'reset') return 'reset';
    if (modeParam === 'staff-register' || (modeParam === 'register' && roleParam === 'staff')) return 'staff';
    if (modeParam === 'admin-register' || (modeParam === 'register' && roleParam === 'admin')) return 'admin';
    if (modeParam === 'register') return 'student';
    return 'signin';
  };

  const activeTab = getActiveTab();

  // Form states - common
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  // Student specific
  const [rollNumber, setRollNumber] = useState('');
  const [studentDepartment, setStudentDepartment] = useState('Computer Science & Engineering');

  // Staff specific
  const [staffId, setStaffId] = useState('');
  const [staffDepartment, setStaffDepartment] = useState('Campus Security & Property Custody Division');
  const [designation, setDesignation] = useState('Assistant Custody Officer');

  // Admin specific
  const [adminId, setAdminId] = useState('');
  const [adminDepartment, setAdminDepartment] = useState('Dean Office / IT Administration');
  const [inviteCode, setInviteCode] = useState('');
  const [showInviteCode, setShowInviteCode] = useState(false);

  // Password reset
  const [resetEmail, setResetEmail] = useState('');

  // Status feedback
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Security Notice Modal State
  const [showSecurityModal, setShowSecurityModal] = useState(false);

  useEffect(() => {
    setError(null);
    setSuccessMsg(null);
    const qEmail = searchParams.get('email');
    if (qEmail) {
      setResetEmail(qEmail);
      setEmail(qEmail);
    }
  }, [modeParam, roleParam, searchParams]);

  const handleQuickDemoFill = (demoEmail: string, _demoRole: string) => {
    setEmail(demoEmail);
    const users = storageService.getUsers();
    const foundUser = users.find((u) => u.email.toLowerCase() === demoEmail.toLowerCase());
    setPassword(foundUser?.demoPassword || 'demo123');
    setError(null);
    setSuccessMsg(null);
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      const res = await authService.signIn(email, password);
      setLoading(false);
      if (res.success && res.user) {
        setCurrentUser(res.user);
        const redirectUrl = searchParams.get('redirect');
        if (redirectUrl) {
          navigate(redirectUrl);
        } else if (res.user?.role === 'staff') {
          navigate('/staff');
        } else if (res.user?.role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/dashboard');
        }
      } else {
        setError(res.message);
      }
    } catch {
      setLoading(false);
      setError('An unexpected sign-in error occurred.');
    }
  };

  const handleStudentRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setSuccessMsg(null);

    if (password !== confirmPassword) {
      setError('Passwords do not match. Please ensure both password entries are identical.');
      return;
    }

    setLoading(true);

    try {
      const res = await authService.register({
        name: name.trim(),
        email: email.trim(),
        rollNumber: rollNumber.trim(),
        department: studentDepartment,
        phone: phone.trim() || '+91 98000 00000',
        password: password.trim(),
      });
      setLoading(false);

      if (res.success && res.user) {
        setSuccessMsg(
          `Student account created for ${name.trim()}! You can now sign in using your college credentials.`
        );
        setPassword('');
        setConfirmPassword('');
      } else {
        setError(res.message);
      }
    } catch {
      setLoading(false);
      setError('An unexpected error occurred during student registration.');
    }
  };

  const handleStaffRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setSuccessMsg(null);

    if (password !== confirmPassword) {
      setError('Passwords do not match. Please ensure both password entries are identical.');
      return;
    }

    setLoading(true);

    try {
      const res = await authService.registerStaff({
        name: name.trim(),
        email: email.trim(),
        staffId: staffId.trim(),
        department: staffDepartment,
        designation: designation.trim(),
        password: password.trim(),
        phone: phone.trim(),
      });
      setLoading(false);

      if (res.success && res.user) {
        setSuccessMsg(res.message);
        setPassword('');
        setConfirmPassword('');
      } else {
        setError(res.message);
      }
    } catch {
      setLoading(false);
      setError('An unexpected error occurred during staff registration.');
    }
  };

  const handleAdminRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setSuccessMsg(null);

    if (password !== confirmPassword) {
      setError('Passwords do not match. Please ensure both password entries are identical.');
      return;
    }

    setLoading(true);

    try {
      const res = await authService.registerAdmin({
        name: name.trim(),
        email: email.trim(),
        adminId: adminId.trim(),
        password: password.trim(),
        inviteCode: inviteCode.trim(),
        department: adminDepartment,
      });

      setLoading(false);

      if (res.success && res.user) {
        setSuccessMsg(res.message);
        setPassword('');
        setConfirmPassword('');
        setInviteCode('');
      } else {
        setError(res.message);
      }
    } catch {
      setLoading(false);
      setError('An error occurred during cryptographic verification. Please try again.');
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      const res = await authService.requestPasswordReset(email);
      setLoading(false);
      if (res.success) {
        setSuccessMsg(res.message);
        setTimeout(() => {
          setSearchParams({ mode: 'reset', email: email.trim() });
        }, 1200);
      } else {
        setError(res.message);
      }
    } catch {
      setLoading(false);
      setError('Password reset request failed.');
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    const targetEmail = (resetEmail || email || searchParams.get('email') || '').trim();
    setError(null);
    setSuccessMsg(null);

    if (!targetEmail) {
      setError('Please provide your institutional email address.');
      return;
    }

    setLoading(true);

    try {
      const res = await authService.resetPassword(password);
      setLoading(false);
      if (res.success) {
        setSuccessMsg(res.message);
        setTimeout(() => {
          setEmail(targetEmail);
          setPassword('');
          setSearchParams({ mode: 'signin' });
        }, 1500);
      } else {
        setError(res.message);
      }
    } catch {
      setLoading(false);
      setError('Password reset update failed.');
    }
  };

  const tabs = [
    {
      id: 'signin',
      label: 'Sign In',
      icon: <LogIn className="w-3.5 h-3.5" />,
      onClick: () => {
        setError(null);
        setSuccessMsg(null);
        setSearchParams({ mode: 'signin' });
      },
    },
    {
      id: 'student',
      label: 'Student',
      icon: <GraduationCap className="w-3.5 h-3.5" />,
      onClick: () => {
        setError(null);
        setSuccessMsg(null);
        setSearchParams({ mode: 'register', role: 'student' });
      },
    },
    {
      id: 'staff',
      label: 'Staff',
      icon: <Shield className="w-3.5 h-3.5" />,
      onClick: () => {
        setError(null);
        setSuccessMsg(null);
        setSearchParams({ mode: 'register', role: 'staff' });
      },
    },
    {
      id: 'admin',
      label: 'Admin',
      icon: <Key className="w-3.5 h-3.5" />,
      onClick: () => {
        setError(null);
        setSuccessMsg(null);
        setSearchParams({ mode: 'register', role: 'admin' });
      },
    },
  ];

  return (
    <div className="min-h-[100dvh] w-full flex flex-col justify-between bg-[#FBFBFD] dark:bg-[#171918] text-[#1D1D1F] dark:text-[#F5F5F2] transition-colors">
      {/* Top minimal header */}
      <header className="w-full px-4 sm:px-8 py-4 flex items-center justify-between border-b border-black/[0.06] dark:border-white/[0.08] bg-[#FBFBFD]/85 dark:bg-[#171918]/85 backdrop-blur-xl">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-xl bg-[#1D1D1F] dark:bg-[#F5F5F2] text-white dark:text-[#171918] flex items-center justify-center shadow-xs">
            <GraduationCap className="w-4 h-4" />
          </div>
          <div>
            <div className="text-sm font-semibold text-[#1D1D1F] dark:text-[#F5F5F2] flex items-center gap-1.5 leading-none">
              <span>CampusLost</span>
              <span className="inline-flex items-center px-1.5 py-0.2 rounded-full bg-[#EAF2ED] dark:bg-[#1E3325] text-[#2D5A43] dark:text-[#8BB79A] text-[9px] font-medium border border-[#D1E2D7] dark:border-[#8BB79A]/20">
                EEC
              </span>
            </div>
            <p className="text-[10px] text-[#86868B] dark:text-[#A6AAA6] hidden sm:block">
              Easwari Engineering College
            </p>
          </div>
        </Link>

        <div className="flex items-center gap-2 sm:gap-4 text-xs font-medium text-[#6E6E73] dark:text-[#A6AAA6]">
          <Link
            to="/"
            className="hover:text-[#1D1D1F] dark:hover:text-[#F5F5F2] transition-colors flex items-center gap-1"
          >
            <Globe className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Home</span>
          </Link>
          <Link
            to="/search"
            className="hover:text-[#1D1D1F] dark:hover:text-[#F5F5F2] transition-colors flex items-center gap-1"
          >
            <Search className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Directory</span>
          </Link>
          <Link
            to="/help"
            className="hover:text-[#1D1D1F] dark:hover:text-[#F5F5F2] transition-colors flex items-center gap-1"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Help</span>
          </Link>
        </div>
      </header>

      {/* Main Authentication Card */}
      <main className="flex-1 w-full flex items-center justify-center px-4 py-10 sm:py-14">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-lg bg-white dark:bg-[#202321] border border-black/[0.08] dark:border-white/[0.08] rounded-3xl p-7 sm:p-9 shadow-[0_20px_60px_rgba(0,0,0,0.06)] dark:shadow-[0_20px_60px_rgba(0,0,0,0.4)] space-y-6"
        >
          {/* Card Header */}
          <div className="text-center space-y-1.5">
            <div className="w-10 h-10 rounded-2xl bg-[#EAF2ED] dark:bg-[#1E3325] border border-[#D1E2D7] dark:border-[#8BB79A]/20 text-[#2D5A43] dark:text-[#8BB79A] flex items-center justify-center mx-auto mb-1">
              <GraduationCap className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-semibold text-[#1D1D1F] dark:text-[#F5F5F2] tracking-tight">
              {activeTab === 'signin' && 'Sign in to CampusLost'}
              {activeTab === 'student' && 'Student Account Creation'}
              {activeTab === 'staff' && 'Staff Custody Officer Access'}
              {activeTab === 'admin' && 'Administrator Provisioning'}
              {activeTab === 'forgot' && 'Reset Account Password'}
              {activeTab === 'reset' && 'Set New Password'}
            </h1>
            <p className="text-xs text-[#6E6E73] dark:text-[#A6AAA6]">
              Easwari Engineering College campus lost &amp; found service
            </p>
          </div>

          {/* Segmented Tab Controls */}
          {activeTab !== 'forgot' && activeTab !== 'reset' && (
            <div className="grid grid-cols-4 gap-1 p-1 bg-[#F5F5F7] dark:bg-[#292D2A] rounded-full border border-black/[0.04] dark:border-white/[0.08] text-xs font-medium">
              {tabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={tab.onClick}
                    className={`py-1.5 px-2 rounded-full transition-all flex items-center justify-center gap-1 text-xs cursor-pointer ${
                      isActive
                        ? 'bg-white dark:bg-[#202321] text-[#1D1D1F] dark:text-[#F5F5F2] font-semibold shadow-xs'
                        : 'text-[#6E6E73] dark:text-[#A6AAA6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F2]'
                    }`}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Alert messages */}
          {error && (
            <div className="p-3.5 bg-[#FDF0F0] dark:bg-[#341B1B] border border-[#F8D4D4] dark:border-[#6B2828] text-[#8A2626] dark:text-[#F29E9E] text-xs rounded-2xl flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 text-[#8A2626] dark:text-[#F29E9E] mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-4 bg-[#EAF2ED] dark:bg-[#1E3325] border border-[#D1E2D7] dark:border-[#8BB79A]/20 text-[#204633] dark:text-[#8BB79A] text-xs rounded-2xl space-y-2">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 shrink-0 text-[#2D5A43] dark:text-[#8BB79A]" />
                <span className="font-medium">{successMsg}</span>
              </div>
              {activeTab !== 'signin' && (
                <div className="pt-2 border-t border-[#D1E2D7] dark:border-[#8BB79A]/20 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setSearchParams({ mode: 'signin' })}
                    className="px-3.5 py-1.5 bg-[#2D5A43] hover:bg-[#234634] dark:bg-[#8BB79A] dark:hover:bg-[#7AA789] text-white dark:text-[#171918] font-medium text-xs rounded-full transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <LogIn className="w-3.5 h-3.5" /> Proceed to Sign In
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Forms */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'signin' && (
                <form onSubmit={handleSignIn} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F2] mb-1">
                      Institutional Email
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#86868B] dark:text-[#7A7F7A]" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="e.g. aditya.r@easwari.ac.in"
                        className="w-full h-11 pl-10 pr-3.5 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] rounded-xl text-xs text-[#1D1D1F] dark:text-[#F5F5F2] placeholder:text-[#86868B] dark:placeholder:text-[#7A7F7A] focus:bg-white dark:focus:bg-[#202321] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] focus:ring-2 focus:ring-[#2D5A43]/15 dark:focus:ring-[#8BB79A]/20 outline-hidden transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F2]">Password</label>
                      <button
                        type="button"
                        onClick={() => setSearchParams({ mode: 'forgot' })}
                        className="text-[11px] text-[#2D5A43] dark:text-[#8BB79A] hover:underline font-medium cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#86868B] dark:text-[#7A7F7A]" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="w-full h-11 pl-10 pr-10 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] rounded-xl text-xs text-[#1D1D1F] dark:text-[#F5F5F2] placeholder:text-[#86868B] dark:placeholder:text-[#7A7F7A] focus:bg-white dark:focus:bg-[#202321] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] focus:ring-2 focus:ring-[#2D5A43]/15 dark:focus:ring-[#8BB79A]/20 outline-hidden transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#86868B] dark:text-[#A6AAA6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F2]"
                        aria-label="Toggle password visibility"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full h-11 bg-[#1D1D1F] hover:bg-[#333336] dark:bg-[#F5F5F2] dark:hover:bg-[#E5E5E0] text-white dark:text-[#171918] text-xs font-medium rounded-full shadow-xs transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                  >
                    {loading ? 'Signing in...' : 'Sign In'}
                  </button>

                  {/* Quick Demo Access */}
                  <div className="pt-3 border-t border-black/[0.06] dark:border-white/[0.08] space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-[#86868B] dark:text-[#A6AAA6]">
                      <span>Quick Demo Perspectives:</span>
                      <span className="font-mono">Password: demo123</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-[11px]">
                      <button
                        type="button"
                        onClick={() => handleQuickDemoFill('aditya.r@easwari.ac.in', 'Student')}
                        className="p-2 rounded-xl bg-[#F5F5F7] dark:bg-[#292D2A] hover:bg-[#EAEAEA] dark:hover:bg-[#343834] text-[#1D1D1F] dark:text-[#F5F5F2] text-center font-medium border border-black/[0.04] dark:border-white/[0.08] transition-all cursor-pointer"
                      >
                        Student (Aditya)
                      </button>
                      <button
                        type="button"
                        onClick={() => handleQuickDemoFill('p.sundaram@easwari.ac.in', 'Staff')}
                        className="p-2 rounded-xl bg-[#F5F5F7] dark:bg-[#292D2A] hover:bg-[#EAEAEA] dark:hover:bg-[#343834] text-[#1D1D1F] dark:text-[#F5F5F2] text-center font-medium border border-black/[0.04] dark:border-white/[0.08] transition-all cursor-pointer"
                      >
                        Staff (Sundaram)
                      </button>
                      <button
                        type="button"
                        onClick={() => handleQuickDemoFill('admin@easwari.ac.in', 'Admin')}
                        className="p-2 rounded-xl bg-[#F5F5F7] dark:bg-[#292D2A] hover:bg-[#EAEAEA] dark:hover:bg-[#343834] text-[#1D1D1F] dark:text-[#F5F5F2] text-center font-medium border border-black/[0.04] dark:border-white/[0.08] transition-all cursor-pointer"
                      >
                        Admin (Dr. Senthil)
                      </button>
                    </div>
                  </div>
                </form>
              )}

              {activeTab === 'student' && (
                <form onSubmit={handleStudentRegister} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F2] mb-1">
                      Full Name *
                    </label>
                    <div className="relative">
                      <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#86868B] dark:text-[#7A7F7A]" />
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Karthik V."
                        className="w-full h-10 pl-10 pr-3.5 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] rounded-xl text-xs text-[#1D1D1F] dark:text-[#F5F5F2] placeholder:text-[#86868B] dark:placeholder:text-[#7A7F7A] focus:bg-white dark:focus:bg-[#202321] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] focus:ring-2 focus:ring-[#2D5A43]/15 dark:focus:ring-[#8BB79A]/20 outline-hidden"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F2] mb-1">
                      Official College Email *
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#86868B] dark:text-[#7A7F7A]" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="e.g. karthik.v@easwari.ac.in"
                        className="w-full h-10 pl-10 pr-3.5 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] rounded-xl text-xs text-[#1D1D1F] dark:text-[#F5F5F2] placeholder:text-[#86868B] dark:placeholder:text-[#7A7F7A] focus:bg-white dark:focus:bg-[#202321] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] focus:ring-2 focus:ring-[#2D5A43]/15 dark:focus:ring-[#8BB79A]/20 outline-hidden"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F2] mb-1">
                        Roll / Register Number *
                      </label>
                      <input
                        type="text"
                        required
                        value={rollNumber}
                        onChange={(e) => setRollNumber(e.target.value)}
                        placeholder="e.g. 310622104050"
                        className="w-full h-10 px-3.5 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] rounded-xl text-xs font-mono text-[#1D1D1F] dark:text-[#F5F5F2] placeholder:text-[#86868B] dark:placeholder:text-[#7A7F7A] focus:bg-white dark:focus:bg-[#202321] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] focus:ring-2 focus:ring-[#2D5A43]/15 dark:focus:ring-[#8BB79A]/20 outline-hidden"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F2] mb-1">
                        Contact Phone
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98402 12345"
                        className="w-full h-10 px-3.5 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] rounded-xl text-xs text-[#1D1D1F] dark:text-[#F5F5F2] placeholder:text-[#86868B] dark:placeholder:text-[#7A7F7A] focus:bg-white dark:focus:bg-[#202321] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] focus:ring-2 focus:ring-[#2D5A43]/15 dark:focus:ring-[#8BB79A]/20 outline-hidden"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F2] mb-1">
                      Department
                    </label>
                    <select
                      value={studentDepartment}
                      onChange={(e) => setStudentDepartment(e.target.value)}
                      className="w-full h-10 px-3 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] rounded-xl text-xs text-[#1D1D1F] dark:text-[#F5F5F2] focus:bg-white dark:focus:bg-[#202321] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] outline-hidden cursor-pointer"
                    >
                      <option value="Computer Science & Engineering" className="dark:bg-[#202321]">Computer Science &amp; Engineering</option>
                      <option value="Information Technology" className="dark:bg-[#202321]">Information Technology</option>
                      <option value="Mechanical Engineering" className="dark:bg-[#202321]">Mechanical Engineering</option>
                      <option value="ECE / EEE Department" className="dark:bg-[#202321]">ECE / EEE Department</option>
                      <option value="Civil Engineering" className="dark:bg-[#202321]">Civil Engineering</option>
                      <option value="Biomedical Engineering" className="dark:bg-[#202321]">Biomedical Engineering</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F2] mb-1">
                        Password *
                      </label>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Min 6 characters"
                        className="w-full h-10 px-3.5 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] rounded-xl text-xs text-[#1D1D1F] dark:text-[#F5F5F2] placeholder:text-[#86868B] dark:placeholder:text-[#7A7F7A] focus:bg-white dark:focus:bg-[#202321] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] focus:ring-2 focus:ring-[#2D5A43]/15 dark:focus:ring-[#8BB79A]/20 outline-hidden"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F2] mb-1">
                        Confirm Password *
                      </label>
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter password"
                        className="w-full h-10 px-3.5 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] rounded-xl text-xs text-[#1D1D1F] dark:text-[#F5F5F2] placeholder:text-[#86868B] dark:placeholder:text-[#7A7F7A] focus:bg-white dark:focus:bg-[#202321] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] focus:ring-2 focus:ring-[#2D5A43]/15 dark:focus:ring-[#8BB79A]/20 outline-hidden"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full h-11 bg-[#1D1D1F] hover:bg-[#333336] dark:bg-[#F5F5F2] dark:hover:bg-[#E5E5E0] text-white dark:text-[#171918] text-xs font-medium rounded-full shadow-xs transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {loading ? 'Creating Student Account...' : 'Register Student Account'}
                  </button>

                  <div className="pt-2 text-center text-xs text-[#86868B] dark:text-[#A6AAA6]">
                    Already have an account?{' '}
                    <button
                      type="button"
                      onClick={() => setSearchParams({ mode: 'signin' })}
                      className="text-[#2D5A43] dark:text-[#8BB79A] font-medium hover:underline cursor-pointer"
                    >
                      Sign In
                    </button>
                  </div>
                </form>
              )}

              {activeTab === 'staff' && (
                <form onSubmit={handleStaffRegister} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F2] mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Officer R. Sundaram"
                      className="w-full h-10 px-3.5 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] rounded-xl text-xs text-[#1D1D1F] dark:text-[#F5F5F2] placeholder:text-[#86868B] dark:placeholder:text-[#7A7F7A] focus:bg-white dark:focus:bg-[#202321] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] focus:ring-2 focus:ring-[#2D5A43]/15 dark:focus:ring-[#8BB79A]/20 outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F2] mb-1">
                      Official College Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. sundaram.r@easwari.ac.in"
                      className="w-full h-10 px-3.5 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] rounded-xl text-xs text-[#1D1D1F] dark:text-[#F5F5F2] placeholder:text-[#86868B] dark:placeholder:text-[#7A7F7A] focus:bg-white dark:focus:bg-[#202321] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] focus:ring-2 focus:ring-[#2D5A43]/15 dark:focus:ring-[#8BB79A]/20 outline-hidden"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F2] mb-1">
                        Staff ID / Badge *
                      </label>
                      <input
                        type="text"
                        required
                        value={staffId}
                        onChange={(e) => setStaffId(e.target.value)}
                        placeholder="e.g. EEC-SEC-404"
                        className="w-full h-10 px-3.5 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] rounded-xl text-xs font-mono text-[#1D1D1F] dark:text-[#F5F5F2] placeholder:text-[#86868B] dark:placeholder:text-[#7A7F7A] focus:bg-white dark:focus:bg-[#202321] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] focus:ring-2 focus:ring-[#2D5A43]/15 dark:focus:ring-[#8BB79A]/20 outline-hidden"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F2] mb-1">
                        Designation *
                      </label>
                      <input
                        type="text"
                        required
                        value={designation}
                        onChange={(e) => setDesignation(e.target.value)}
                        placeholder="e.g. Custody Guard, Lab Officer"
                        className="w-full h-10 px-3.5 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] rounded-xl text-xs text-[#1D1D1F] dark:text-[#F5F5F2] placeholder:text-[#86868B] dark:placeholder:text-[#7A7F7A] focus:bg-white dark:focus:bg-[#202321] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] focus:ring-2 focus:ring-[#2D5A43]/15 dark:focus:ring-[#8BB79A]/20 outline-hidden"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F2] mb-1">
                      Department Unit
                    </label>
                    <select
                      value={staffDepartment}
                      onChange={(e) => setStaffDepartment(e.target.value)}
                      className="w-full h-10 px-3 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] rounded-xl text-xs text-[#1D1D1F] dark:text-[#F5F5F2] focus:bg-white dark:focus:bg-[#202321] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] outline-hidden cursor-pointer"
                    >
                      <option value="Campus Security & Property Custody Division" className="dark:bg-[#202321]">Campus Security &amp; Custody</option>
                      <option value="Central Library & Research Desk" className="dark:bg-[#202321]">Central Library Desk</option>
                      <option value="Central Computing Facility (CCF)" className="dark:bg-[#202321]">Central Computing Facility</option>
                      <option value="Admin Block Custody Reception" className="dark:bg-[#202321]">Admin Block Room 104 Reception</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F2] mb-1">
                        Password *
                      </label>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Min 6 characters"
                        className="w-full h-10 px-3.5 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] rounded-xl text-xs text-[#1D1D1F] dark:text-[#F5F5F2] placeholder:text-[#86868B] dark:placeholder:text-[#7A7F7A] focus:bg-white dark:focus:bg-[#202321] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] focus:ring-2 focus:ring-[#2D5A43]/15 dark:focus:ring-[#8BB79A]/20 outline-hidden"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F2] mb-1">
                        Confirm Password *
                      </label>
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter password"
                        className="w-full h-10 px-3.5 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] rounded-xl text-xs text-[#1D1D1F] dark:text-[#F5F5F2] placeholder:text-[#86868B] dark:placeholder:text-[#7A7F7A] focus:bg-white dark:focus:bg-[#202321] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] focus:ring-2 focus:ring-[#2D5A43]/15 dark:focus:ring-[#8BB79A]/20 outline-hidden"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full h-11 bg-[#1D1D1F] hover:bg-[#333336] dark:bg-[#F5F5F2] dark:hover:bg-[#E5E5E0] text-white dark:text-[#171918] text-xs font-medium rounded-full shadow-xs transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {loading ? 'Creating Staff Account...' : 'Register Staff Account'}
                  </button>

                  <div className="pt-2 text-center text-xs text-[#86868B] dark:text-[#A6AAA6]">
                    Already registered?{' '}
                    <button
                      type="button"
                      onClick={() => setSearchParams({ mode: 'signin' })}
                      className="text-[#2D5A43] dark:text-[#8BB79A] font-medium hover:underline cursor-pointer"
                    >
                      Sign In
                    </button>
                  </div>
                </form>
              )}

              {activeTab === 'admin' && (
                <form onSubmit={handleAdminRegister} className="space-y-4">
                  <div className="p-3 bg-[#FAF4E8] dark:bg-[#2C2619] border border-[#EFE1C4] dark:border-[#524424] rounded-2xl text-[11px] text-[#7D5414] dark:text-[#E2C37E] space-y-1">
                    <div className="flex items-center gap-1.5 font-medium">
                      <Info className="w-3.5 h-3.5 text-[#B07B28] dark:text-[#E2C37E] shrink-0" />
                      <span>Authorized Provisioning Token Required</span>
                    </div>
                    <p className="leading-relaxed">
                      Admin access requires an authorized one-time token generated from the Dean / IT Admin Console.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F2] mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Dr. K. Senthil Nathan"
                      className="w-full h-10 px-3.5 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] rounded-xl text-xs text-[#1D1D1F] dark:text-[#F5F5F2] placeholder:text-[#86868B] dark:placeholder:text-[#7A7F7A] focus:bg-white dark:focus:bg-[#202321] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] focus:ring-2 focus:ring-[#2D5A43]/15 dark:focus:ring-[#8BB79A]/20 outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F2] mb-1">
                      Official College Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. dean.it@easwari.ac.in"
                      className="w-full h-10 px-3.5 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] rounded-xl text-xs text-[#1D1D1F] dark:text-[#F5F5F2] placeholder:text-[#86868B] dark:placeholder:text-[#7A7F7A] focus:bg-white dark:focus:bg-[#202321] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] focus:ring-2 focus:ring-[#2D5A43]/15 dark:focus:ring-[#8BB79A]/20 outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F2] mb-1">
                      Invitation / Provisioning Token *
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#86868B] dark:text-[#7A7F7A]" />
                      <input
                        type={showInviteCode ? 'text' : 'password'}
                        required
                        value={inviteCode}
                        onChange={(e) => setInviteCode(e.target.value)}
                        placeholder="Enter Dean / IT invitation token"
                        className="w-full h-10 pl-10 pr-10 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] rounded-xl text-xs font-mono text-[#1D1D1F] dark:text-[#F5F5F2] placeholder:text-[#86868B] dark:placeholder:text-[#7A7F7A] focus:bg-white dark:focus:bg-[#202321] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] focus:ring-2 focus:ring-[#2D5A43]/15 dark:focus:ring-[#8BB79A]/20 outline-hidden"
                      />
                      <button
                        type="button"
                        onClick={() => setShowInviteCode(!showInviteCode)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#86868B] dark:text-[#A6AAA6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F2]"
                      >
                        {showInviteCode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F2] mb-1">
                        Password *
                      </label>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Min 6 characters"
                        className="w-full h-10 px-3.5 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] rounded-xl text-xs text-[#1D1D1F] dark:text-[#F5F5F2] placeholder:text-[#86868B] dark:placeholder:text-[#7A7F7A] focus:bg-white dark:focus:bg-[#202321] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] focus:ring-2 focus:ring-[#2D5A43]/15 dark:focus:ring-[#8BB79A]/20 outline-hidden"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F2] mb-1">
                        Confirm Password *
                      </label>
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter password"
                        className="w-full h-10 px-3.5 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] rounded-xl text-xs text-[#1D1D1F] dark:text-[#F5F5F2] placeholder:text-[#86868B] dark:placeholder:text-[#7A7F7A] focus:bg-white dark:focus:bg-[#202321] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] focus:ring-2 focus:ring-[#2D5A43]/15 dark:focus:ring-[#8BB79A]/20 outline-hidden"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full h-11 bg-[#1D1D1F] hover:bg-[#333336] dark:bg-[#F5F5F2] dark:hover:bg-[#E5E5E0] text-white dark:text-[#171918] text-xs font-medium rounded-full shadow-xs transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {loading ? 'Verifying Authorization...' : 'Provision Administrator'}
                  </button>

                  <div className="pt-2 text-center text-xs text-[#86868B] dark:text-[#A6AAA6]">
                    Already have an account?{' '}
                    <button
                      type="button"
                      onClick={() => setSearchParams({ mode: 'signin' })}
                      className="text-[#2D5A43] dark:text-[#8BB79A] font-medium hover:underline cursor-pointer"
                    >
                      Sign In
                    </button>
                  </div>
                </form>
              )}

              {activeTab === 'forgot' && (
                <form onSubmit={handleForgotPassword} className="space-y-4">
                  <div className="p-3 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.04] dark:border-white/[0.08] rounded-2xl text-[11px] text-[#6E6E73] dark:text-[#A6AAA6] flex items-start gap-2">
                    <Info className="w-3.5 h-3.5 text-[#2D5A43] dark:text-[#8BB79A] shrink-0 mt-0.5" />
                    <span>
                      Enter your registered institutional email to receive password reset instructions.
                    </span>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F2] mb-1">
                      Institutional Email
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. aditya.r@easwari.ac.in"
                      className="w-full h-10 px-3.5 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] rounded-xl text-xs text-[#1D1D1F] dark:text-[#F5F5F2] placeholder:text-[#86868B] dark:placeholder:text-[#7A7F7A] focus:bg-white dark:focus:bg-[#202321] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] focus:ring-2 focus:ring-[#2D5A43]/15 dark:focus:ring-[#8BB79A]/20 outline-hidden"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full h-10 bg-[#1D1D1F] hover:bg-[#333336] dark:bg-[#F5F5F2] dark:hover:bg-[#E5E5E0] text-white dark:text-[#171918] text-xs font-medium rounded-full shadow-xs cursor-pointer"
                  >
                    {loading ? 'Sending Request...' : 'Send Reset Link'}
                  </button>

                  <div className="flex items-center justify-between text-xs pt-2">
                    <button
                      type="button"
                      onClick={() => setSearchParams({ mode: 'reset', email })}
                      className="text-[#2D5A43] dark:text-[#8BB79A] hover:underline font-medium cursor-pointer"
                    >
                      Enter New Password →
                    </button>
                    <button
                      type="button"
                      onClick={() => setSearchParams({ mode: 'signin' })}
                      className="text-[#86868B] dark:text-[#A6AAA6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F2] cursor-pointer"
                    >
                      Back to Sign In
                    </button>
                  </div>
                </form>
              )}

              {activeTab === 'reset' && (
                <form onSubmit={handleResetPassword} className="space-y-4">
                  <div className="p-3 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.04] dark:border-white/[0.08] rounded-2xl text-[11px] text-[#6E6E73] dark:text-[#A6AAA6] flex items-start gap-2">
                    <Info className="w-3.5 h-3.5 text-[#2D5A43] dark:text-[#8BB79A] shrink-0 mt-0.5" />
                    <span>
                      Set a new password for your account.
                    </span>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F2] mb-1">
                      Institutional Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={resetEmail || email}
                      onChange={(e) => setResetEmail(e.target.value)}
                      placeholder="e.g. aditya.r@easwari.ac.in"
                      className="w-full h-10 px-3.5 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] rounded-xl text-xs text-[#1D1D1F] dark:text-[#F5F5F2] placeholder:text-[#86868B] dark:placeholder:text-[#7A7F7A] focus:bg-white dark:focus:bg-[#202321] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] focus:ring-2 focus:ring-[#2D5A43]/15 dark:focus:ring-[#8BB79A]/20 outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F2] mb-1">
                      New Password *
                    </label>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className="w-full h-10 px-3.5 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] rounded-xl text-xs text-[#1D1D1F] dark:text-[#F5F5F2] placeholder:text-[#86868B] dark:placeholder:text-[#7A7F7A] focus:bg-white dark:focus:bg-[#202321] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] focus:ring-2 focus:ring-[#2D5A43]/15 dark:focus:ring-[#8BB79A]/20 outline-hidden"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full h-10 bg-[#1D1D1F] hover:bg-[#333336] dark:bg-[#F5F5F2] dark:hover:bg-[#E5E5E0] text-white dark:text-[#171918] text-xs font-medium rounded-full shadow-xs cursor-pointer"
                  >
                    {loading ? 'Saving...' : 'Update Password'}
                  </button>

                  <div className="text-center pt-2">
                    <button
                      type="button"
                      onClick={() => setSearchParams({ mode: 'signin' })}
                      className="text-xs text-[#2D5A43] dark:text-[#8BB79A] font-medium hover:underline cursor-pointer"
                    >
                      Back to Sign In
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </main>

      {/* Minimalist Apple Footnote */}
      <footer className="w-full px-4 sm:px-8 py-4 border-t border-black/[0.06] dark:border-white/[0.08] bg-[#FBFBFD] dark:bg-[#171918] flex flex-col sm:flex-row items-center justify-between text-xs text-[#86868B] dark:text-[#A6AAA6] gap-2">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-[#2D5A43] dark:bg-[#8BB79A]" />
          <span>Easwari Engineering College · Campus Property Custody</span>
        </div>
        <button
          type="button"
          onClick={() => setShowSecurityModal(!showSecurityModal)}
          className="text-[#2D5A43] dark:text-[#8BB79A] hover:underline flex items-center gap-1 font-medium transition-colors cursor-pointer"
        >
          <Shield className="w-3.5 h-3.5 text-[#2D5A43] dark:text-[#8BB79A]" />
          <span>Security Architecture Notice</span>
        </button>
      </footer>

      {/* Security Architecture Modal */}
      <AnimatePresence>
        {showSecurityModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2 }}
              className="bg-white dark:bg-[#202321] border border-black/[0.08] dark:border-white/[0.08] rounded-3xl p-6 sm:p-7 max-w-lg w-full text-[#1D1D1F] dark:text-[#F5F5F2] text-xs space-y-4 shadow-[0_20px_60px_rgba(0,0,0,0.12)] dark:shadow-[0_20px_60px_rgba(0,0,0,0.4)] relative"
            >
              <div className="flex items-center justify-between border-b border-black/[0.06] dark:border-white/[0.08] pb-3">
                <div className="flex items-center gap-2 text-[#2D5A43] dark:text-[#8BB79A] font-semibold text-sm">
                  <Shield className="w-4 h-4 text-[#2D5A43] dark:text-[#8BB79A]" />
                  <span>Security &amp; Privilege Architecture</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowSecurityModal(false)}
                  className="p-1 rounded-full hover:bg-[#F5F5F7] dark:hover:bg-[#292D2A] text-[#86868B] dark:text-[#A6AAA6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F2]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 leading-relaxed text-[11px] text-[#6E6E73] dark:text-[#A6AAA6]">
                <p>
                  <strong className="text-[#1D1D1F] dark:text-[#F5F5F2]">Local Demonstration Safeguards:</strong> In this local development build, administrative provisioning utilizes client-side SHA-256 token verification. Plaintext secrets are never stored in browser storage.
                </p>
                <p>
                  <strong className="text-[#1D1D1F] dark:text-[#F5F5F2]">Production Backend Integration:</strong> The architecture interfaces with the Java Spring Boot service (Port 8080) and Supabase database with role-based policies.
                </p>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowSecurityModal(false)}
                  className="px-4 py-2 bg-[#1D1D1F] hover:bg-[#333336] dark:bg-[#F5F5F2] dark:hover:bg-[#E5E5E0] text-white dark:text-[#171918] font-medium rounded-full text-xs transition-colors cursor-pointer"
                >
                  Close Notice
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
