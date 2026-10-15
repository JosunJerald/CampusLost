import React, { useState, useEffect, useRef } from 'react';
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
  Sparkles,
  Cpu,
  Globe,
  Search,
  HelpCircle,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { authService } from '../services/authService';
import { storageService } from '../services/storageService';
import { AICampusGuardian, GuardianVisualState } from '../components/AICampusGuardian';
import { CampusNightEnvironment } from '../components/CampusNightEnvironment';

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

  // Initial Loading Sequence (Unifying loading screen and login page)
  const [isInitializing, setIsInitializing] = useState(() => {
    if (typeof window !== 'undefined') {
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) return false;
      return !sessionStorage.getItem('campuslost_auth_initialized');
    }
    return true;
  });
  const [initStep, setInitStep] = useState(0);

  useEffect(() => {
    if (isInitializing) {
      const t1 = setTimeout(() => setInitStep(1), 240);
      const t2 = setTimeout(() => setInitStep(2), 540);
      const t3 = setTimeout(() => {
        sessionStorage.setItem('campuslost_auth_initialized', 'true');
        setIsInitializing(false);
      }, 820);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
        clearTimeout(t3);
      };
    }
  }, [isInitializing]);

  // AI Campus Guardian Interactive State
  const containerRef = useRef<HTMLDivElement>(null);
  const [pointerPos, setPointerPos] = useState({ x: 0, y: 0 });
  const [hasInteractedPointer, setHasInteractedPointer] = useState(false);
  const [inputFocus, setInputFocus] = useState<'none' | 'email' | 'password'>('none');
  const [authSuccess, setAuthSuccess] = useState(false);

  // Pointer position tracker with normalization
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!containerRef.current || isInitializing) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    setPointerPos({
      x: Math.max(-1, Math.min(1, x)),
      y: Math.max(-1, Math.min(1, y)),
    });
    setHasInteractedPointer(true);
  };

  const handlePointerLeave = () => {
    setPointerPos({ x: 0, y: 0 });
  };

  // Determine guardian state with clear state priority
  const getGuardianState = (): GuardianVisualState => {
    if (isInitializing) return 'loading';
    if (authSuccess) return 'success';
    if (error) return 'error';
    if (loading) return 'scanning';
    if (inputFocus === 'password') return 'password-focus';
    if (inputFocus === 'email') return 'email-focus';
    if (hasInteractedPointer) return 'pointer';
    return 'ambient';
  };

  const guardianState = getGuardianState();

  // Sync / clear on mode change
  useEffect(() => {
    setError(null);
    setSuccessMsg(null);
    setAuthSuccess(false);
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

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setSuccessMsg(null);
    setAuthSuccess(false);
    setLoading(true);

    setTimeout(() => {
      const res = authService.signIn(email, password);
      setLoading(false);
      if (res.success && res.user) {
        setAuthSuccess(true);
        setCurrentUser(res.user);
        // Allow guardian success animation (calm cyan glow and expanding light-ring) to play smoothly
        setTimeout(() => {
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
        }, 650);
      } else {
        setError(res.message);
      }
    }, 450);
  };

  const handleStudentRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setSuccessMsg(null);

    if (password !== confirmPassword) {
      setError('Passwords do not match. Please ensure both password entries are identical.');
      return;
    }

    setLoading(true);

    setTimeout(() => {
      const res = authService.register({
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
          `Student demonstration account created for ${name.trim()}! You can now sign in using your institutional email and password.`
        );
        setPassword('');
        setConfirmPassword('');
      } else {
        setError(res.message);
      }
    }, 400);
  };

  const handleStaffRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setSuccessMsg(null);

    if (password !== confirmPassword) {
      setError('Passwords do not match. Please ensure both password entries are identical.');
      return;
    }

    setLoading(true);

    setTimeout(() => {
      const res = authService.registerStaff({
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
    }, 400);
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

  const handleForgotPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    setTimeout(() => {
      const res = authService.requestPasswordReset(email);
      setLoading(false);
      if (res.success) {
        setSuccessMsg(res.message);
        setTimeout(() => {
          setSearchParams({ mode: 'reset', email: email.trim() });
        }, 1200);
      } else {
        setError(res.message);
      }
    }, 400);
  };

  const handleResetPassword = (e: React.FormEvent) => {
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

    setTimeout(() => {
      const res = authService.resetPassword(targetEmail, password);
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
    }, 400);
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
      label: 'Student Sign Up',
      icon: <GraduationCap className="w-3.5 h-3.5" />,
      onClick: () => {
        setError(null);
        setSuccessMsg(null);
        setSearchParams({ mode: 'register', role: 'student' });
      },
    },
    {
      id: 'staff',
      label: 'Staff Sign Up',
      icon: <Shield className="w-3.5 h-3.5" />,
      onClick: () => {
        setError(null);
        setSuccessMsg(null);
        setSearchParams({ mode: 'register', role: 'staff' });
      },
    },
    {
      id: 'admin',
      label: 'Admin Sign Up',
      icon: <Key className="w-3.5 h-3.5" />,
      onClick: () => {
        setError(null);
        setSuccessMsg(null);
        setSearchParams({ mode: 'register', role: 'admin' });
      },
    },
  ];

  const getInitStatusText = () => {
    if (initStep === 0) return 'Activating Sentinel Verification Core...';
    if (initStep === 1) return 'Synchronizing Campus Property Custody Registry...';
    return 'Security Perimeter Online • Ready';
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={!isInitializing ? handlePointerMove : undefined}
      onPointerLeave={handlePointerLeave}
      className="relative min-h-[100dvh] w-full flex flex-col justify-between overflow-x-hidden bg-[#070D1A] text-white select-none"
    >
      {/* LAYER A: Cinematic Campus Night Environment Backdrop (Always Active & Shared) */}
      <CampusNightEnvironment pointerPos={pointerPos} />

      {/* STAGE 1: UNIFIED INITIAL LOADING SEQUENCE */}
      <AnimatePresence>
        {isInitializing && (
          <motion.div
            key="authLoadingStage"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.4, ease: 'easeInOut' }}
            className="absolute inset-0 z-50 flex flex-col items-center justify-center p-6 text-center bg-[#070D1A]/70 backdrop-blur-md pointer-events-none"
          >
            {/* Centered Sentinel Orb in Loading State */}
            <AICampusGuardian
              state="loading"
              size={240}
              showTelemetry={false}
            />

            {/* Portal Branding and Initializing Message */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.3 }}
              className="mt-6 flex flex-col items-center max-w-sm"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-950/80 border border-cyan-500/40 text-cyan-300 text-[11px] font-mono tracking-wider shadow-lg shadow-cyan-950/40 mb-3">
                <Cpu className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                <span>INITIALIZING CAMPUSLOST</span>
              </div>

              <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
                <span>Campus<span className="text-cyan-400">Lost</span></span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-blue-900/60 border border-blue-400/30 text-blue-300 font-mono">
                  EEC
                </span>
              </h2>

              <p className="text-xs text-slate-300 mt-1 mb-4">
                Easwari Engineering College • Property Custody &amp; Sentinel
              </p>

              {/* Progress Indicator Bar */}
              <div className="w-56 h-1 bg-slate-800 rounded-full overflow-hidden border border-slate-700/60 mb-2">
                <motion.div
                  className="h-full bg-gradient-to-r from-blue-500 via-cyan-400 to-emerald-400"
                  initial={{ width: '15%' }}
                  animate={{
                    width: initStep === 0 ? '45%' : initStep === 1 ? '85%' : '100%',
                  }}
                  transition={{ duration: 0.3, ease: 'easeOut' }}
                />
              </div>

              {/* Telemetry Message */}
              <p className="text-[11px] font-mono text-cyan-300/90 h-4">
                {getInitStatusText()}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* STAGE 2: FULL-SCREEN AUTHENTICATION EXPERIENCE */}
      {/* Top Navigation Bar: Integrated Seamless Full-Screen Header */}
      <header className="w-full px-4 sm:px-8 py-3.5 flex items-center justify-between border-b border-blue-500/15 bg-[#070D1A]/75 backdrop-blur-md z-30">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-600 text-white flex items-center justify-center shadow-md shadow-blue-900/40 group-hover:scale-105 transition-transform duration-200">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-bold text-white flex items-center gap-1.5 leading-none">
              <span>Campus<span className="text-cyan-400">Lost</span></span>
              <span className="inline-flex items-center justify-center px-1.5 py-0.5 rounded-full bg-[#142546] border border-blue-500/40 text-cyan-300 text-[9px] font-bold">
                EEC
              </span>
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5 hidden sm:block">
              Easwari Engineering College • Smart Custody
            </p>
          </div>
        </Link>

        {/* Navigation Action Links */}
        <div className="flex items-center gap-1 sm:gap-3 text-xs font-medium text-slate-300">
          <Link
            to="/"
            className="px-2.5 py-1.5 rounded-lg hover:text-white hover:bg-white/5 transition-colors flex items-center gap-1.5"
            title="Return to Public Portal Home"
          >
            <Globe className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Public Portal</span>
          </Link>
          <Link
            to="/search"
            className="px-2.5 py-1.5 rounded-lg hover:text-white hover:bg-white/5 transition-colors flex items-center gap-1.5"
            title="Search Lost and Found Items"
          >
            <Search className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Find Items</span>
          </Link>
          <Link
            to="/help"
            className="px-2.5 py-1.5 rounded-lg hover:text-white hover:bg-white/5 transition-colors flex items-center gap-1.5"
            title="Help & Safety Guidelines"
          >
            <HelpCircle className="w-3.5 h-3.5 text-cyan-400" />
            <span>Help</span>
          </Link>
        </div>
      </header>

      {/* Main Content Stage: Centered Full-Screen Composition */}
      <main className="flex-1 w-full flex items-center justify-center px-4 sm:px-6 lg:px-10 py-6 sm:py-8 z-10">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut', delay: isInitializing ? 0.35 : 0 }}
          className="w-full max-w-6xl mx-auto"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* LAYER B: AI Campus Guardian Stage (Desktop Left Column) */}
            <div className="hidden lg:flex lg:col-span-5 flex-col items-center justify-center text-center p-4">
              {/* Guardian Architecture Title Badge */}
              <div className="mb-3 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-950/70 border border-cyan-500/30 text-cyan-300 text-[11px] font-mono tracking-wider shadow-lg shadow-cyan-950/30 backdrop-blur-md">
                <Cpu className="w-3.5 h-3.5 text-cyan-400" />
                <span>AI CAMPUS GUARDIAN SENTINEL</span>
              </div>

              <h2 className="text-2xl font-bold text-white tracking-tight mb-2">
                Autonomous Verification Core
              </h2>
              <p className="text-xs text-slate-300 max-w-xs mb-4 leading-relaxed">
                Real-time reactive security sentinel monitoring campus property custody, lost item claims, and role authorization.
              </p>

              {/* The Living Guardian Orb */}
              <div className="my-1">
                <AICampusGuardian
                  state={guardianState}
                  pointerPos={pointerPos}
                  size={320}
                  compact={false}
                />
              </div>

              {/* Live Security Feature Tags */}
              <div className="mt-5 grid grid-cols-2 gap-2 text-[10px] font-mono text-slate-300 max-w-xs w-full">
                <div className="p-2 rounded-xl bg-slate-900/60 border border-slate-700/60 flex items-center gap-1.5 backdrop-blur-md">
                  <Shield className="w-3 h-3 text-cyan-400" />
                  <span>SHA-256 ENCRYPT</span>
                </div>
                <div className="p-2 rounded-xl bg-slate-900/60 border border-slate-700/60 flex items-center gap-1.5 backdrop-blur-md">
                  <Sparkles className="w-3 h-3 text-blue-400" />
                  <span>SMART MATCH AI</span>
                </div>
              </div>
            </div>

            {/* LAYER C: Modern Glassmorphic Login Panel (Desktop Right Column / Mobile Center) */}
            <div className="lg:col-span-7 max-w-xl w-full mx-auto space-y-4">
              {/* Compact Guardian Orb for Mobile / Tablet */}
              <div className="flex lg:hidden flex-col items-center justify-center mb-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-blue-950/70 border border-cyan-500/30 text-cyan-300 text-[10px] font-mono tracking-wider mb-2">
                  <Cpu className="w-3 h-3 text-cyan-400" />
                  <span>AI CAMPUS GUARDIAN</span>
                </div>
                <AICampusGuardian
                  state={guardianState}
                  pointerPos={pointerPos}
                  size={200}
                  compact={true}
                />
              </div>

              {/* Portal Header */}
              <div className="text-center lg:text-left space-y-1">
                <div className="flex items-center justify-center lg:justify-start gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-600 text-white flex items-center justify-center shadow-md shadow-blue-900/40">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <div>
                    <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                      CampusLost Authentication
                    </h1>
                    <p className="text-[11px] text-slate-300">
                      Easwari Engineering College Institutional Access &amp; Role Provisioning
                    </p>
                  </div>
                </div>
              </div>

              {/* Framer Motion Segmented Auth Selector (Sign In | Student | Staff | Admin) */}
              {activeTab !== 'forgot' && activeTab !== 'reset' && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1.5 bg-[#0A1224]/85 border border-slate-700/70 rounded-2xl text-xs font-semibold shadow-inner relative backdrop-blur-md">
                  {tabs.map((tab) => {
                    const isActive = activeTab === tab.id;
                    return (
                      <motion.button
                        key={tab.id}
                        type="button"
                        onClick={tab.onClick}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className={`relative py-2.5 px-3 rounded-xl transition-colors duration-150 flex items-center justify-center gap-1.5 text-xs select-none outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                          isActive
                            ? 'text-white font-bold'
                            : 'text-slate-400 hover:text-white hover:bg-white/5'
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="activeAuthTabIndicator"
                            className="absolute inset-0 bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl shadow-md -z-0"
                            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                          />
                        )}
                        <span className="relative z-10 flex items-center gap-1.5">
                          {tab.icon}
                          <span>{tab.label}</span>
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              )}

              {/* Main Auth Container (Glassmorphic Deep Navy Surface) */}
              <div className="bg-[#0D182E]/90 border border-blue-500/25 rounded-3xl p-6 sm:p-7 shadow-2xl backdrop-blur-xl relative overflow-hidden space-y-5">
                {/* Password Focus Security Scan Line Sweep */}
                {inputFocus === 'password' && (
                  <motion.div
                    initial={{ top: '-10%', opacity: 0 }}
                    animate={{ top: '110%', opacity: [0, 0.35, 0.5, 0.35, 0] }}
                    transition={{ duration: 2.6, repeat: Infinity, ease: 'linear' }}
                    className="pointer-events-none absolute inset-x-0 h-16 bg-gradient-to-b from-transparent via-indigo-500/20 to-transparent border-b border-indigo-400/40"
                  />
                )}

                {/* Authenticating Velocity Beam */}
                {loading && (
                  <motion.div
                    initial={{ top: '-5%', opacity: 0 }}
                    animate={{ top: '105%', opacity: [0, 0.45, 0.7, 0.45, 0] }}
                    transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
                    className="pointer-events-none absolute inset-x-0 h-24 bg-gradient-to-b from-transparent via-cyan-400/25 to-transparent border-y border-cyan-400/50"
                  />
                )}

                {/* Success Radiant Overlay */}
                {authSuccess && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="pointer-events-none absolute inset-0 bg-radial from-emerald-500/20 via-cyan-500/10 to-transparent"
                  />
                )}

                {/* Error / Success Notifications */}
                {error && (
                  <div className="p-3.5 bg-rose-950/70 border border-rose-500/40 text-rose-200 text-xs rounded-xl flex items-start gap-2.5 animate-in fade-in">
                    <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                {successMsg && (
                  <div className="p-4 bg-emerald-950/70 border border-emerald-500/40 text-emerald-200 text-xs rounded-xl space-y-2 animate-in fade-in">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 shrink-0 text-emerald-400" />
                      <span className="font-semibold">{successMsg}</span>
                    </div>
                    {activeTab !== 'signin' && (
                      <div className="pt-2 border-t border-emerald-500/30 flex justify-end">
                        <button
                          type="button"
                          onClick={() => setSearchParams({ mode: 'signin' })}
                          className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg transition-all flex items-center gap-1.5 shadow-sm"
                        >
                          <LogIn className="w-3.5 h-3.5" /> Proceed to Sign In
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Animated Form Content */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.25 }}
                  >
                    {/* 1. SIGN IN FORM */}
                    {activeTab === 'signin' && (
                      <form onSubmit={handleSignIn} className="space-y-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-200 mb-1">
                            College Institutional Email
                          </label>
                          <div className="relative">
                            <Mail className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors ${inputFocus === 'email' ? 'text-cyan-400' : 'text-slate-400'}`} />
                            <input
                              type="email"
                              required
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              onFocus={() => setInputFocus('email')}
                              onBlur={() => setInputFocus('none')}
                              placeholder="e.g. aditya.r@easwari.ac.in"
                              className="w-full h-11 pl-10 pr-3 bg-[#070E1C]/80 border border-slate-700 rounded-xl text-xs text-white placeholder:text-slate-500 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 outline-none transition-all"
                            />
                          </div>
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-xs font-semibold text-slate-200">Password</label>
                            <button
                              type="button"
                              onClick={() => setSearchParams({ mode: 'forgot' })}
                              className="text-[11px] text-cyan-400 hover:text-cyan-300 hover:underline font-semibold"
                            >
                              Forgot password?
                            </button>
                          </div>
                          <div className="relative">
                            <Lock className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors ${inputFocus === 'password' ? 'text-indigo-400' : 'text-slate-400'}`} />
                            <input
                              type={showPassword ? 'text' : 'password'}
                              required
                              value={password}
                              onChange={(e) => setPassword(e.target.value)}
                              onFocus={() => setInputFocus('password')}
                              onBlur={() => setInputFocus('none')}
                              placeholder="Enter demonstration password"
                              className="w-full h-11 pl-10 pr-10 bg-[#070E1C]/80 border border-slate-700 rounded-xl text-xs text-white placeholder:text-slate-500 focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 outline-none transition-all"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
                              aria-label="Toggle password visibility"
                            >
                              <AnimatePresence mode="wait" initial={false}>
                                <motion.div
                                  key={showPassword ? 'hide' : 'show'}
                                  initial={{ opacity: 0, scale: 0.8 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  exit={{ opacity: 0, scale: 0.8 }}
                                  transition={{ duration: 0.15 }}
                                >
                                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </motion.div>
                              </AnimatePresence>
                            </button>
                          </div>
                        </div>

                        <button
                          type="submit"
                          disabled={loading}
                          className="w-full py-3 bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-blue-700/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50 active:scale-[0.98]"
                        >
                          {loading ? (
                            <>
                              <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                              <span>Guardian Scanning Credentials...</span>
                            </>
                          ) : (
                            'Sign In to CampusLost'
                          )}
                        </button>

                        {/* Quick Demo Selector */}
                        <div className="pt-3 border-t border-slate-700/60 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider block">
                              Quick Demo Access:
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono">Password: demo123</span>
                          </div>
                          <div className="grid grid-cols-3 gap-2 text-[11px]">
                            <button
                              type="button"
                              onClick={() => handleQuickDemoFill('aditya.r@easwari.ac.in', 'Student')}
                              className="p-2.5 rounded-xl bg-slate-900/60 hover:bg-blue-950/60 text-slate-200 text-center font-medium border border-slate-700/70 hover:border-blue-400/50 transition-all"
                            >
                              🎓 Student
                            </button>
                            <button
                              type="button"
                              onClick={() => handleQuickDemoFill('p.sundaram@easwari.ac.in', 'Staff')}
                              className="p-2.5 rounded-xl bg-slate-900/60 hover:bg-blue-950/60 text-slate-200 text-center font-medium border border-slate-700/70 hover:border-blue-400/50 transition-all"
                            >
                              🛡️ Staff Guard
                            </button>
                            <button
                              type="button"
                              onClick={() => handleQuickDemoFill('admin@easwari.ac.in', 'Admin')}
                              className="p-2.5 rounded-xl bg-slate-900/60 hover:bg-blue-950/60 text-slate-200 text-center font-medium border border-slate-700/70 hover:border-blue-400/50 transition-all"
                            >
                              ⚙️ Admin
                            </button>
                          </div>
                        </div>
                      </form>
                    )}

                    {/* 2. STUDENT REGISTRATION FORM */}
                    {activeTab === 'student' && (
                      <form onSubmit={handleStudentRegister} className="space-y-4">
                        <div className="flex items-center gap-2 pb-1 border-b border-slate-700/60 text-cyan-400 font-semibold text-xs">
                          <GraduationCap className="w-4 h-4 text-cyan-400" />
                          <span>Student Account Registration</span>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-200 mb-1">
                            Full Name *
                          </label>
                          <div className="relative">
                            <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                              type="text"
                              required
                              value={name}
                              onChange={(e) => setName(e.target.value)}
                              placeholder="e.g. Karthik V."
                              className="w-full h-10 pl-10 pr-3 bg-[#070E1C]/80 border border-slate-700 rounded-xl text-xs text-white placeholder:text-slate-500 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 outline-none"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-200 mb-1">
                            Official College Email *
                          </label>
                          <div className="relative">
                            <Mail className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors ${inputFocus === 'email' ? 'text-cyan-400' : 'text-slate-400'}`} />
                            <input
                              type="email"
                              required
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              onFocus={() => setInputFocus('email')}
                              onBlur={() => setInputFocus('none')}
                              placeholder="e.g. karthik.v@easwari.ac.in"
                              className="w-full h-10 pl-10 pr-3 bg-[#070E1C]/80 border border-slate-700 rounded-xl text-xs text-white placeholder:text-slate-500 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 outline-none"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-semibold text-slate-200 mb-1">
                              Roll / Register Number *
                            </label>
                            <div className="relative">
                              <BadgeCheck className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                              <input
                                type="text"
                                required
                                value={rollNumber}
                                onChange={(e) => setRollNumber(e.target.value)}
                                placeholder="e.g. 310622104050"
                                className="w-full h-10 pl-10 pr-3 bg-[#070E1C]/80 border border-slate-700 rounded-xl text-xs font-mono text-white placeholder:text-slate-500 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 outline-none"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-slate-200 mb-1">
                              Contact Phone
                            </label>
                            <div className="relative">
                              <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                              <input
                                type="tel"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                placeholder="+91 98402 12345"
                                className="w-full h-10 pl-10 pr-3 bg-[#070E1C]/80 border border-slate-700 rounded-xl text-xs text-white placeholder:text-slate-500 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 outline-none"
                              />
                            </div>
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-200 mb-1">
                            Department
                          </label>
                          <div className="relative">
                            <Building className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <select
                              value={studentDepartment}
                              onChange={(e) => setStudentDepartment(e.target.value)}
                              className="w-full h-10 pl-10 pr-3 bg-[#070E1C]/90 border border-slate-700 rounded-xl text-xs text-white focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 outline-none"
                            >
                              <option value="Computer Science & Engineering">Computer Science &amp; Engineering</option>
                              <option value="Information Technology">Information Technology</option>
                              <option value="Mechanical Engineering">Mechanical Engineering</option>
                              <option value="ECE / EEE Department">ECE / EEE Department</option>
                              <option value="Civil Engineering">Civil Engineering</option>
                              <option value="Biomedical Engineering">Biomedical Engineering</option>
                            </select>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-semibold text-slate-200 mb-1">
                              Password *
                            </label>
                            <div className="relative">
                              <Lock className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors ${inputFocus === 'password' ? 'text-indigo-400' : 'text-slate-400'}`} />
                              <input
                                type={showPassword ? 'text' : 'password'}
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                onFocus={() => setInputFocus('password')}
                                onBlur={() => setInputFocus('none')}
                                placeholder="Min 6 characters"
                                className="w-full h-10 pl-10 pr-9 bg-[#070E1C]/80 border border-slate-700 rounded-xl text-xs text-white placeholder:text-slate-500 focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                              >
                                {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                              </button>
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-slate-200 mb-1">
                              Confirm Password *
                            </label>
                            <div className="relative">
                              <Lock className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors ${inputFocus === 'password' ? 'text-indigo-400' : 'text-slate-400'}`} />
                              <input
                                type={showConfirmPassword ? 'text' : 'password'}
                                required
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                onFocus={() => setInputFocus('password')}
                                onBlur={() => setInputFocus('none')}
                                placeholder="Re-enter password"
                                className="w-full h-10 pl-10 pr-9 bg-[#070E1C]/80 border border-slate-700 rounded-xl text-xs text-white placeholder:text-slate-500 focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                              >
                                {showConfirmPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                              </button>
                            </div>
                          </div>
                        </div>

                        <button
                          type="submit"
                          disabled={loading}
                          className="w-full py-3 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-xs font-bold rounded-xl shadow-md transition-all disabled:opacity-50"
                        >
                          {loading ? 'Creating Student Account...' : 'Register Student Account'}
                        </button>

                        <div className="pt-2 text-center text-xs text-slate-400">
                          Already have an account?{' '}
                          <button
                            type="button"
                            onClick={() => setSearchParams({ mode: 'signin' })}
                            className="text-cyan-400 hover:text-cyan-300 font-bold hover:underline"
                          >
                            Sign In
                          </button>
                        </div>
                      </form>
                    )}

                    {/* 3. STAFF REGISTRATION FORM */}
                    {activeTab === 'staff' && (
                      <form onSubmit={handleStaffRegister} className="space-y-4">
                        <div className="flex items-center gap-2 pb-1 border-b border-slate-700/60 text-cyan-400 font-semibold text-xs">
                          <Shield className="w-4 h-4 text-cyan-400" />
                          <span>Campus Custody &amp; Staff Registration</span>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-200 mb-1">
                            Full Name *
                          </label>
                          <div className="relative">
                            <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                              type="text"
                              required
                              value={name}
                              onChange={(e) => setName(e.target.value)}
                              placeholder="e.g. Dr. M. Kavitha / Officer R. Sundaram"
                              className="w-full h-10 pl-10 pr-3 bg-[#070E1C]/80 border border-slate-700 rounded-xl text-xs text-white placeholder:text-slate-500 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 outline-none"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-200 mb-1">
                            Official College Email *
                          </label>
                          <div className="relative">
                            <Mail className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors ${inputFocus === 'email' ? 'text-cyan-400' : 'text-slate-400'}`} />
                            <input
                              type="email"
                              required
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              onFocus={() => setInputFocus('email')}
                              onBlur={() => setInputFocus('none')}
                              placeholder="e.g. kavitha.m@easwari.ac.in"
                              className="w-full h-10 pl-10 pr-3 bg-[#070E1C]/80 border border-slate-700 rounded-xl text-xs text-white placeholder:text-slate-500 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 outline-none"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-semibold text-slate-200 mb-1">
                              Staff ID / Employee ID *
                            </label>
                            <div className="relative">
                              <BadgeCheck className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                              <input
                                type="text"
                                required
                                value={staffId}
                                onChange={(e) => setStaffId(e.target.value)}
                                placeholder="e.g. EEC-SEC-404"
                                className="w-full h-10 pl-10 pr-3 bg-[#070E1C]/80 border border-slate-700 rounded-xl text-xs font-mono text-white placeholder:text-slate-500 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 outline-none"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-slate-200 mb-1">
                              Designation *
                            </label>
                            <div className="relative">
                              <Briefcase className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                              <input
                                type="text"
                                required
                                value={designation}
                                onChange={(e) => setDesignation(e.target.value)}
                                placeholder="e.g. Custody Guard, Lab Officer"
                                className="w-full h-10 pl-10 pr-3 bg-[#070E1C]/80 border border-slate-700 rounded-xl text-xs text-white placeholder:text-slate-500 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 outline-none"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-semibold text-slate-200 mb-1">
                              Department *
                            </label>
                            <div className="relative">
                              <Building className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                              <select
                                value={staffDepartment}
                                onChange={(e) => setStaffDepartment(e.target.value)}
                                className="w-full h-10 pl-10 pr-3 bg-[#070E1C]/90 border border-slate-700 rounded-xl text-xs text-white focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 outline-none"
                              >
                                <option value="Campus Security & Property Custody Division">
                                  Campus Security &amp; Custody
                                </option>
                                <option value="Central Library & Research Desk">
                                  Central Library Desk
                                </option>
                                <option value="Central Computing Facility (CCF)">
                                  Central Computing Facility
                                </option>
                                <option value="Mechanical Engineering Block">
                                  Mechanical Engineering Dept
                                </option>
                                <option value="ECE / EEE Complex">ECE / EEE Complex</option>
                                <option value="Computer Science & Engineering">
                                  Computer Science Dept
                                </option>
                                <option value="Admin Block Custody Reception">
                                  Admin Block Room 104 Reception
                                </option>
                              </select>
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-slate-200 mb-1">
                              Staff Contact Phone
                            </label>
                            <div className="relative">
                              <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                              <input
                                type="tel"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                placeholder="+91 44 4392 3004"
                                className="w-full h-10 pl-10 pr-3 bg-[#070E1C]/80 border border-slate-700 rounded-xl text-xs text-white placeholder:text-slate-500 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 outline-none"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-semibold text-slate-200 mb-1">
                              Password *
                            </label>
                            <div className="relative">
                              <Lock className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors ${inputFocus === 'password' ? 'text-indigo-400' : 'text-slate-400'}`} />
                              <input
                                type={showPassword ? 'text' : 'password'}
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                onFocus={() => setInputFocus('password')}
                                onBlur={() => setInputFocus('none')}
                                placeholder="Min 6 characters"
                                className="w-full h-10 pl-10 pr-9 bg-[#070E1C]/80 border border-slate-700 rounded-xl text-xs text-white placeholder:text-slate-500 focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                              >
                                {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                              </button>
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-slate-200 mb-1">
                              Confirm Password *
                            </label>
                            <div className="relative">
                              <Lock className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors ${inputFocus === 'password' ? 'text-indigo-400' : 'text-slate-400'}`} />
                              <input
                                type={showConfirmPassword ? 'text' : 'password'}
                                required
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                onFocus={() => setInputFocus('password')}
                                onBlur={() => setInputFocus('none')}
                                placeholder="Re-enter password"
                                className="w-full h-10 pl-10 pr-9 bg-[#070E1C]/80 border border-slate-700 rounded-xl text-xs text-white placeholder:text-slate-500 focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                              >
                                {showConfirmPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                              </button>
                            </div>
                          </div>
                        </div>

                        <button
                          type="submit"
                          disabled={loading}
                          className="w-full py-3 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-xs font-bold rounded-xl shadow-md transition-all disabled:opacity-50"
                        >
                          {loading ? 'Creating Staff Custody Account...' : 'Register Staff Member'}
                        </button>

                        <div className="pt-2 text-center text-xs text-slate-400">
                          Already have an account?{' '}
                          <button
                            type="button"
                            onClick={() => setSearchParams({ mode: 'signin' })}
                            className="text-cyan-400 hover:text-cyan-300 font-bold hover:underline"
                          >
                            Sign In
                          </button>
                        </div>
                      </form>
                    )}

                    {/* 4. ADMIN REGISTRATION FORM */}
                    {activeTab === 'admin' && (
                      <form onSubmit={handleAdminRegister} className="space-y-4">
                        <div className="flex items-center gap-2 pb-1 border-b border-slate-700/60 text-amber-400 font-semibold text-xs">
                          <Key className="w-4 h-4 text-amber-400" />
                          <span>Privileged Administrator Provisioning</span>
                        </div>

                        {/* Security Protocol Alert */}
                        <div className="p-3.5 bg-amber-950/60 border border-amber-500/40 rounded-xl text-[11px] text-amber-200 space-y-1.5">
                          <div className="flex items-center gap-1.5 text-amber-300 font-bold">
                            <Info className="w-4 h-4 shrink-0 text-amber-400" />
                            <span>Restricted Provisioning Policy</span>
                          </div>
                          <p className="leading-relaxed opacity-90">
                            Administrator access grants privileged oversight over custody records and item moderation. To prevent unauthorized role assignment, registration requires an authorized one-time invitation token generated by Dean / IT Administration from the Admin Console.
                          </p>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-200 mb-1">
                            Full Name *
                          </label>
                          <div className="relative">
                            <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                              type="text"
                              required
                              value={name}
                              onChange={(e) => setName(e.target.value)}
                              placeholder="e.g. Prof. Rajesh Kumar"
                              className="w-full h-10 pl-10 pr-3 bg-[#070E1C]/80 border border-slate-700 rounded-xl text-xs text-white placeholder:text-slate-500 focus:border-amber-400 focus:ring-1 focus:ring-amber-400 outline-none"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-200 mb-1">
                            Official College Email *
                          </label>
                          <div className="relative">
                            <Mail className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors ${inputFocus === 'email' ? 'text-amber-400' : 'text-slate-400'}`} />
                            <input
                              type="email"
                              required
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              onFocus={() => setInputFocus('email')}
                              onBlur={() => setInputFocus('none')}
                              placeholder="e.g. r.kumar@easwari.ac.in"
                              className="w-full h-10 pl-10 pr-3 bg-[#070E1C]/80 border border-slate-700 rounded-xl text-xs text-white placeholder:text-slate-500 focus:border-amber-400 focus:ring-1 focus:ring-amber-400 outline-none"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-semibold text-slate-200 mb-1">
                              Administrator ID *
                            </label>
                            <div className="relative">
                              <BadgeCheck className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                              <input
                                type="text"
                                required
                                value={adminId}
                                onChange={(e) => setAdminId(e.target.value)}
                                placeholder="e.g. EEC-ADM-012"
                                className="w-full h-10 pl-10 pr-3 bg-[#070E1C]/80 border border-slate-700 rounded-xl text-xs font-mono text-white placeholder:text-slate-500 focus:border-amber-400 focus:ring-1 focus:ring-amber-400 outline-none"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-slate-200 mb-1">
                              Department / Administrative Unit
                            </label>
                            <div className="relative">
                              <Building className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                              <input
                                type="text"
                                value={adminDepartment}
                                onChange={(e) => setAdminDepartment(e.target.value)}
                                placeholder="e.g. Dean Office / IT Administration"
                                className="w-full h-10 pl-10 pr-3 bg-[#070E1C]/80 border border-slate-700 rounded-xl text-xs text-white placeholder:text-slate-500 focus:border-amber-400 focus:ring-1 focus:ring-amber-400 outline-none"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Admin Registration Code / Invitation Code */}
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                              <Key className="w-3.5 h-3.5 text-amber-400" />
                              <span>Admin Registration Code or Invitation Code *</span>
                            </label>
                            <span className="text-[10px] text-amber-300 font-mono">Required for Admin</span>
                          </div>
                          <div className="relative">
                            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-400" />
                            <input
                              type={showInviteCode ? 'text' : 'password'}
                              required
                              value={inviteCode}
                              onChange={(e) => setInviteCode(e.target.value)}
                              placeholder="Enter authorized Dean/IT invitation token"
                              className="w-full h-11 pl-10 pr-10 bg-[#070E1C]/80 border border-slate-700 rounded-xl text-xs font-mono text-white placeholder:text-slate-500 focus:border-amber-400 focus:ring-1 focus:ring-amber-400 outline-none transition-all"
                            />
                            <button
                              type="button"
                              onClick={() => setShowInviteCode(!showInviteCode)}
                              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                              aria-label="Toggle code visibility"
                            >
                              {showInviteCode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                          </div>
                          <p className="text-[11px] text-slate-400 mt-1">
                            Demonstration note: Invitation tokens are generated by Dean Dr. Nathan via the Admin Console &gt; Accounts tab.
                          </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-semibold text-slate-200 mb-1">
                              Administrator Password *
                            </label>
                            <div className="relative">
                              <Lock className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors ${inputFocus === 'password' ? 'text-indigo-400' : 'text-slate-400'}`} />
                              <input
                                type={showPassword ? 'text' : 'password'}
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                onFocus={() => setInputFocus('password')}
                                onBlur={() => setInputFocus('none')}
                                placeholder="Min 6 characters"
                                className="w-full h-10 pl-10 pr-9 bg-[#070E1C]/80 border border-slate-700 rounded-xl text-xs text-white placeholder:text-slate-500 focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                              >
                                {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                              </button>
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-slate-200 mb-1">
                              Confirm Password *
                            </label>
                            <div className="relative">
                              <Lock className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors ${inputFocus === 'password' ? 'text-indigo-400' : 'text-slate-400'}`} />
                              <input
                                type={showConfirmPassword ? 'text' : 'password'}
                                required
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                onFocus={() => setInputFocus('password')}
                                onBlur={() => setInputFocus('none')}
                                placeholder="Re-enter password"
                                className="w-full h-10 pl-10 pr-9 bg-[#070E1C]/80 border border-slate-700 rounded-xl text-xs text-white placeholder:text-slate-500 focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                              >
                                {showConfirmPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                              </button>
                            </div>
                          </div>
                        </div>

                        <button
                          type="submit"
                          disabled={loading}
                          className="w-full py-3 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white text-xs font-bold rounded-xl shadow-md transition-all disabled:opacity-50"
                        >
                          {loading ? 'Verifying Authorization & Provisioning...' : 'Provision Administrator Account'}
                        </button>

                        <div className="pt-2 text-center text-xs text-slate-400">
                          Already have an administrator account?{' '}
                          <button
                            type="button"
                            onClick={() => setSearchParams({ mode: 'signin' })}
                            className="text-amber-400 hover:text-amber-300 font-bold hover:underline"
                          >
                            Sign In
                          </button>
                        </div>
                      </form>
                    )}

                    {/* 5. FORGOT PASSWORD */}
                    {activeTab === 'forgot' && (
                      <form onSubmit={handleForgotPassword} className="space-y-4">
                        <div className="p-3.5 bg-slate-900/70 border border-slate-700/60 rounded-xl text-[11px] text-slate-300 flex items-start gap-2">
                          <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                          <span>
                            Enter your registered Easwari demonstration email to verify your mock account. Since this application runs without a backend mail server, you will proceed directly to choose a new password.
                          </span>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-200 mb-1">
                            College Email Address
                          </label>
                          <div className="relative">
                            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                              type="email"
                              required
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              onFocus={() => setInputFocus('email')}
                              onBlur={() => setInputFocus('none')}
                              placeholder="e.g. aditya.r@easwari.ac.in"
                              className="w-full h-10 pl-10 pr-3 bg-[#070E1C]/80 border border-slate-700 rounded-xl text-xs text-white placeholder:text-slate-500 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 outline-none"
                            />
                          </div>
                        </div>

                        <button
                          type="submit"
                          disabled={loading}
                          className="w-full py-2.5 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-xs font-bold rounded-xl shadow-md"
                        >
                          {loading ? 'Verifying Account...' : 'Verify Demo Account'}
                        </button>

                        <div className="flex items-center justify-between text-xs pt-2">
                          <button
                            type="button"
                            onClick={() => setSearchParams({ mode: 'reset', email })}
                            className="text-cyan-400 hover:text-cyan-300 hover:underline font-semibold"
                          >
                            Enter New Password &rarr;
                          </button>
                          <button
                            type="button"
                            onClick={() => setSearchParams({ mode: 'signin' })}
                            className="text-slate-400 hover:text-white"
                          >
                            Back to Sign In
                          </button>
                        </div>
                      </form>
                    )}

                    {/* 6. RESET PASSWORD */}
                    {activeTab === 'reset' && (
                      <form onSubmit={handleResetPassword} className="space-y-4">
                        <div className="p-3.5 bg-slate-900/70 border border-slate-700/60 rounded-xl text-[11px] text-slate-300 flex items-start gap-2">
                          <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                          <span>
                            Set a new simulated password for your demo account. Changes are saved directly in browser storage and will take effect for subsequent sign-ins.
                          </span>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-200 mb-1">
                            College Email Address *
                          </label>
                          <input
                            type="email"
                            required
                            value={resetEmail || email}
                            onChange={(e) => setResetEmail(e.target.value)}
                            placeholder="e.g. aditya.r@easwari.ac.in"
                            className="w-full h-10 px-3 bg-[#070E1C]/80 border border-slate-700 rounded-xl text-xs text-white placeholder:text-slate-500 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-200 mb-1">
                            New Demonstration Password *
                          </label>
                          <input
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            onFocus={() => setInputFocus('password')}
                            onBlur={() => setInputFocus('none')}
                            placeholder="At least 6 characters"
                            className="w-full h-10 px-3 bg-[#070E1C]/80 border border-slate-700 rounded-xl text-xs text-white placeholder:text-slate-500 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 outline-none"
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={loading}
                          className="w-full py-2.5 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-xs font-bold rounded-xl shadow-md"
                        >
                          {loading ? 'Saving...' : 'Update Demonstration Password'}
                        </button>

                        <div className="text-center pt-2">
                          <button
                            type="button"
                            onClick={() => setSearchParams({ mode: 'signin' })}
                            className="text-xs text-cyan-400 hover:text-cyan-300 font-bold hover:underline"
                          >
                            Back to Sign In
                          </button>
                        </div>
                      </form>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </motion.div>
      </main>

      {/* Institutional Sentinel Footer Bar */}
      <footer className="w-full px-4 sm:px-8 py-3.5 border-t border-blue-500/15 bg-[#070D1A]/75 backdrop-blur-md z-30 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-400 gap-2">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>Easwari Engineering College • Sentinel Node EEC-01 Online</span>
        </div>
        <button
          type="button"
          onClick={() => setShowSecurityModal(!showSecurityModal)}
          className="text-cyan-400 hover:text-cyan-300 hover:underline flex items-center gap-1 font-medium transition-colors"
        >
          <Shield className="w-3.5 h-3.5 text-cyan-400" />
          <span>Security &amp; Privilege Architecture</span>
        </button>
      </footer>

      {/* Security Architecture & Privilege Notice Modal */}
      <AnimatePresence>
        {showSecurityModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-[#0D182E] border border-blue-500/30 rounded-2xl p-6 max-w-lg w-full text-slate-300 text-xs space-y-4 shadow-2xl relative"
            >
              <div className="flex items-center justify-between border-b border-slate-700/60 pb-3">
                <div className="flex items-center gap-2 text-cyan-400 font-bold text-sm">
                  <Shield className="w-4 h-4 text-cyan-400" />
                  <span>Security Architecture &amp; Privilege Notice</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowSecurityModal(false)}
                  className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 leading-relaxed text-[11px]">
                <p>
                  <strong className="text-white">Frontend Demonstration Safeguards:</strong> In this individual student project, administrative provisioning uses client-side SHA-256 token verification. Plaintext secrets are never stored in browser storage or hardcoded in source code.
                </p>
                <p>
                  <strong className="text-white">Production Backend Requirement:</strong> Client-side code running in browser storage cannot enforce tamper-proof privilege separation against technical users who inspect localStorage. In a production institutional deployment, true security requires a trusted backend (e.g. Node.js/Java API with database row-level security and campus LDAP/SSO) to enforce role assignments.
                </p>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowSecurityModal(false)}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-xs transition-colors"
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
