import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import {
  GraduationCap,
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  Phone,
  Building,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  Info,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { authService } from '../services/authService';
import { storageService } from '../services/storageService';

export const AuthPages: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { setCurrentUser } = useApp();

  const mode = searchParams.get('mode') || 'signin'; // 'signin' | 'register' | 'forgot' | 'reset'

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [department, setDepartment] = useState('Computer Science & Engineering');
  const [phone, setPhone] = useState('');
  const [resetEmail, setResetEmail] = useState('');

  // Status feedback
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Clear messages and sync resetEmail on mode/query change
  useEffect(() => {
    setError(null);
    setSuccessMsg(null);
    const qEmail = searchParams.get('email');
    if (qEmail) {
      setResetEmail(qEmail);
      setEmail(qEmail);
    }
  }, [mode, searchParams]);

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
    setError(null);
    setSuccessMsg(null);

    setLoading(true);

    setTimeout(() => {
      const res = authService.signIn(email, password);
      setLoading(false);
      if (res.success && res.user) {
        setCurrentUser(res.user);
        const redirectUrl = searchParams.get('redirect');
        if (redirectUrl) {
          navigate(redirectUrl);
        } else if (res.user.role === 'staff') {
          navigate('/staff');
        } else if (res.user.role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/dashboard');
        }
      } else {
        setError(res.message);
      }
    }, 350);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    setLoading(true);

    setTimeout(() => {
      const res = authService.register({
        name: name.trim(),
        email: email.trim(),
        rollNumber: rollNumber.trim(),
        department,
        phone: phone.trim() || '+91 98000 00000',
        password: password.trim(),
      });
      setLoading(false);
      if (res.success && res.user) {
        setCurrentUser(res.user);
        navigate('/dashboard');
      } else {
        setError(res.message);
      }
    }, 350);
  };

  const handleForgotPassword = (e: React.FormEvent) => {
    e.preventDefault();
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
    }, 350);
  };

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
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
    }, 350);
  };

  return (
    <div className="max-w-md mx-auto my-8 pb-16 space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-2xl bg-primary-container text-on-primary flex items-center justify-center mx-auto shadow-sm">
          <GraduationCap className="w-7 h-7" />
        </div>
        <h1 className="text-2xl font-bold text-on-surface">CampusLost Authentication</h1>
        <p className="text-xs text-on-surface-variant">
          Easwari Engineering College Institutional Demonstration Access
        </p>
      </div>

      {/* Main Auth Container */}
      <div className="bg-surface-container-lowest border border-outline-variant rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
        {/* Error / Success Notifications */}
        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs rounded-xl flex items-center gap-2">
            <CheckCircle className="w-4 h-4 shrink-0 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* 1. SIGN IN FORM */}
        {mode === 'signin' && (
          <form onSubmit={handleSignIn} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-on-surface mb-1">
                College Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-outline" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. aditya.r@easwari.ac.in"
                  className="w-full h-11 pl-10 pr-3 bg-surface-container-low border border-outline-variant rounded-xl text-xs text-on-surface focus:border-primary"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-on-surface">Password</label>
                <button
                  type="button"
                  onClick={() => setSearchParams({ mode: 'forgot' })}
                  className="text-[11px] text-primary hover:underline font-semibold"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-outline" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="demo123"
                  className="w-full h-11 pl-10 pr-10 bg-surface-container-low border border-outline-variant rounded-xl text-xs text-on-surface focus:border-primary"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-primary-container hover:bg-primary text-on-primary text-xs font-bold rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? 'Authenticating...' : 'Sign In to CampusLost'}
            </button>

            {/* Quick Demo Selector */}
            <div className="pt-3 border-t border-outline-variant/60 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-outline uppercase tracking-wider block">
                  Quick Demo Access:
                </span>
                <span className="text-[10px] text-outline font-mono">Password: demo123</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => handleQuickDemoFill('aditya.r@easwari.ac.in', 'Student')}
                  className="p-2 rounded-lg bg-surface-container-low hover:bg-surface-container text-on-surface text-center font-medium border border-outline-variant/60"
                >
                  🎓 Student
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDemoFill('p.sundaram@easwari.ac.in', 'Staff')}
                  className="p-2 rounded-lg bg-surface-container-low hover:bg-surface-container text-on-surface text-center font-medium border border-outline-variant/60"
                >
                  🛡️ Staff Guard
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDemoFill('admin@easwari.ac.in', 'Admin')}
                  className="p-2 rounded-lg bg-surface-container-low hover:bg-surface-container text-on-surface text-center font-medium border border-outline-variant/60"
                >
                  ⚙️ Admin
                </button>
              </div>
            </div>

            <div className="pt-2 text-center text-xs text-on-surface-variant">
              New student at Easwari?{' '}
              <button
                type="button"
                onClick={() => setSearchParams({ mode: 'register' })}
                className="text-primary font-bold hover:underline"
              >
                Register an account
              </button>
            </div>
          </form>
        )}

        {/* 2. REGISTRATION FORM */}
        {mode === 'register' && (
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-on-surface mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Karthik V."
                className="w-full h-10 px-3 bg-surface-container-low border border-outline-variant rounded-xl text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-on-surface mb-1">
                Institutional Email *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="karthik.v@easwari.ac.in"
                className="w-full h-10 px-3 bg-surface-container-low border border-outline-variant rounded-xl text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1">
                  Roll / Reg No *
                </label>
                <input
                  type="text"
                  required
                  value={rollNumber}
                  onChange={(e) => setRollNumber(e.target.value)}
                  placeholder="310622104050"
                  className="w-full h-10 px-3 bg-surface-container-low border border-outline-variant rounded-xl text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98402 12345"
                  className="w-full h-10 px-3 bg-surface-container-low border border-outline-variant rounded-xl text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-on-surface mb-1">
                Department
              </label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full h-10 px-3 bg-surface-container-low border border-outline-variant rounded-xl text-xs"
              >
                <option>Computer Science &amp; Engineering</option>
                <option>Mechanical Engineering</option>
                <option>ECE / EEE Department</option>
                <option>Information Technology</option>
                <option>Civil Engineering</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-on-surface mb-1">
                Choose Password *
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full h-10 px-3 bg-surface-container-low border border-outline-variant rounded-xl text-xs"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-primary-container hover:bg-primary text-on-primary text-xs font-bold rounded-xl shadow-sm transition-all"
            >
              {loading ? 'Creating demonstration account...' : 'Create Student Account'}
            </button>

            <div className="pt-2 text-center text-xs text-on-surface-variant">
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => setSearchParams({ mode: 'signin' })}
                className="text-primary font-bold hover:underline"
              >
                Sign In
              </button>
            </div>
          </form>
        )}

        {/* 3. FORGOT PASSWORD */}
        {mode === 'forgot' && (
          <form onSubmit={handleForgotPassword} className="space-y-4">
            <div className="p-3 bg-surface-container-low border border-outline-variant rounded-xl text-[11px] text-on-surface-variant flex items-start gap-2">
              <Info className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <span>
                Enter your registered Easwari demonstration email to verify your mock account. Since this application runs without a backend mail server, you will proceed directly to choose a new password.
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-on-surface mb-1">
                College Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. aditya.r@easwari.ac.in"
                className="w-full h-10 px-3 bg-surface-container-low border border-outline-variant rounded-xl text-xs"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-primary-container hover:bg-primary text-on-primary text-xs font-bold rounded-xl shadow-sm"
            >
              {loading ? 'Verifying Account...' : 'Verify Demo Account'}
            </button>

            <div className="flex items-center justify-between text-xs pt-2">
              <button
                type="button"
                onClick={() => setSearchParams({ mode: 'reset', email })}
                className="text-primary hover:underline font-semibold"
              >
                Enter New Password &rarr;
              </button>
              <button
                type="button"
                onClick={() => setSearchParams({ mode: 'signin' })}
                className="text-outline hover:text-on-surface"
              >
                Back to Sign In
              </button>
            </div>
          </form>
        )}

        {/* 4. RESET PASSWORD */}
        {mode === 'reset' && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div className="p-3 bg-surface-container-low border border-outline-variant rounded-xl text-[11px] text-on-surface-variant flex items-start gap-2">
              <Info className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <span>
                Set a new simulated password for your demo account. Changes are saved directly in browser storage and will take effect for subsequent sign-ins.
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-on-surface mb-1">
                College Email Address *
              </label>
              <input
                type="email"
                required
                value={resetEmail || email}
                onChange={(e) => setResetEmail(e.target.value)}
                placeholder="e.g. aditya.r@easwari.ac.in"
                className="w-full h-10 px-3 bg-surface-container-low border border-outline-variant rounded-xl text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-on-surface mb-1">
                New Demonstration Password *
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full h-10 px-3 bg-surface-container-low border border-outline-variant rounded-xl text-xs"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-primary-container hover:bg-primary text-on-primary text-xs font-bold rounded-xl shadow-sm"
            >
              {loading ? 'Saving...' : 'Update Demonstration Password'}
            </button>

            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => setSearchParams({ mode: 'signin' })}
                className="text-xs text-primary font-bold hover:underline"
              >
                Back to Sign In
              </button>
            </div>
          </form>
        )}
      </div>

      <div className="p-3 bg-surface-container-low border border-outline-variant rounded-2xl text-[11px] text-outline text-center">
        Demonstration security notice: No real credentials or server-side accounts are transmitted. All actions are simulated locally in browser storage.
      </div>
    </div>
  );
};
