import React, { useState, useEffect } from 'react';
import {
  ShieldAlert, Lock, Mail, User, ArrowRight,
  CheckCircle2, AlertCircle, Loader2, Eye, EyeOff,
  ShieldCheck, ArrowLeft
} from 'lucide-react';
import { API_BASE_URL } from '../config';

// ─── Password strength helper ────────────────────────────────────────────────
const getPasswordStrength = (pw) => {
  if (!pw) return { score: 0, label: '', color: '' };
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  if (score <= 1) return { score, label: 'Weak', color: 'bg-rose-500' };
  if (score <= 2) return { score, label: 'Fair', color: 'bg-[#D6A34A]' };
  if (score <= 3) return { score, label: 'Good', color: 'bg-[#788C72]' };
  return { score, label: 'Strong', color: 'bg-[#247A68]' };
};

export default function AuthView({ onLoginSuccess, initialMode = 'login', onBackToLanding }) {
  // Determine initial mode: if URL has ?reset_token=... go straight to reset, else use initialMode
  const getInitialMode = () => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('reset_token')) return 'reset';
    return initialMode || 'login';
  };

  const [mode, setMode] = useState(getInitialMode);

  // Sync mode if initialMode prop changes and URL has no reset token
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (!params.get('reset_token') && initialMode) {
      setMode(initialMode);
    }
  }, [initialMode]);

  // Extract reset token from URL — never shown in any input, used invisibly
  const getUrlToken = () => {
    const params = new URLSearchParams(window.location.search);
    return params.get('reset_token') || '';
  };
  const [urlResetToken] = useState(getUrlToken);

  // Register fields
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [showRegPass, setShowRegPass] = useState(false);

  // Login fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPass, setShowLoginPass] = useState(false);

  // Forgot password
  const [forgotEmail, setForgotEmail] = useState('');

  // Reset password (token comes from URL, never from a UI input)
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);

  // State feedback
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const clearFeedback = () => { setErrorMessage(''); setSuccessMessage(''); };

  const switchMode = (m) => { setMode(m); clearFeedback(); };

  // ─── If reset mode and no URL token, bounce to login ───────────────────────
  useEffect(() => {
    if (mode === 'reset' && !urlResetToken) {
      setMode('login');
      setErrorMessage('Invalid or missing reset link. Please request a new password reset.');
    }
  }, [mode, urlResetToken]);

  // ─── Clear URL param after reading (security hygiene) ──────────────────────
  useEffect(() => {
    if (urlResetToken && window.history.replaceState) {
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [urlResetToken]);

  // ─── Handlers ────────────────────────────────────────────────────────────────
  const handleRegister = async (e) => {
    e.preventDefault();
    clearFeedback();
    if (!regName.trim() || !regEmail.trim() || !regPassword) {
      setErrorMessage('Please fill in all required fields.');
      return;
    }
    if (regPassword.length < 8) {
      setErrorMessage('Password must be at least 8 characters long.');
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setErrorMessage('Password and Confirm Password do not match.');
      return;
    }
    setIsLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: regName.trim(),
          email: regEmail.trim(),
          password: regPassword,
          confirmPassword: regConfirmPassword
        })
      });
      const data = await res.json();
      if (res.ok && data.message === 'success') {
        setSuccessMessage('Account created successfully! Please sign in with your credentials.');
        switchMode('login');
        setLoginEmail(regEmail.trim());
        setRegName(''); setRegEmail(''); setRegPassword(''); setRegConfirmPassword('');
      } else {
        setErrorMessage(data.message || 'Registration failed. Please check your information.');
      }
    } catch (err) {
      setErrorMessage(`Network error: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    clearFeedback();
    if (!loginEmail.trim() || !loginPassword) {
      setErrorMessage('Please enter both your email and password.');
      return;
    }
    setIsLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail.trim(), password: loginPassword })
      });
      const data = await res.json();
      if (res.ok && data.message === 'success' && data.token) {
        localStorage.setItem('docguard_token', data.token);
        localStorage.setItem('docguard_user', data.nm || data.user?.username || 'Researcher');
        if (onLoginSuccess) onLoginSuccess(data.token, data.nm || data.user?.username);
      } else {
        setErrorMessage(data.message || 'Invalid email address or password.');
      }
    } catch (err) {
      setErrorMessage(`Network error: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  // ─── Forgot password request (email-based, token NEVER returned in API response)
  const handleForgotPassword = async (e) => {
    e.preventDefault();
    clearFeedback();
    if (!forgotEmail.trim()) {
      setErrorMessage('Please enter your registered email address.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(forgotEmail.trim())) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }
    setIsLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: forgotEmail.trim() })
      });
      const data = await res.json();
      // Generic success message always shown to prevent email enumeration
      if (res.ok) {
        setSuccessMessage(data.info || 'If that email is registered, a reset link has been sent. Please check your inbox.');
        setForgotEmail('');
      } else {
        setErrorMessage(data.message || 'Error processing request. Please try again.');
      }
    } catch (err) {
      setErrorMessage(`Network error: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  // ─── Reset password (token read from URL parameter, hashed and verified on backend)
  const handleResetPassword = async (e) => {
    e.preventDefault();
    clearFeedback();
    if (!urlResetToken) {
      setErrorMessage('Missing password reset token. Please request a new link.');
      return;
    }
    if (!newPassword || !confirmNewPassword) {
      setErrorMessage('Please enter and confirm your new password.');
      return;
    }
    if (newPassword.length < 8) {
      setErrorMessage('Password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }
    setIsLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: urlResetToken,       // token read from URL, not from any visible input
          password: newPassword,
          confirmPassword: confirmNewPassword
        })
      });
      const data = await res.json();
      if (res.ok && data.message === 'success') {
        setSuccessMessage('Password reset successfully! Please sign in with your new password.');
        setNewPassword(''); setConfirmNewPassword('');
        setTimeout(() => switchMode('login'), 1800);
      } else {
        setErrorMessage(data.message || 'Failed to reset password. The link may have expired or already been used.');
      }
    } catch (err) {
      setErrorMessage(`Network error: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  // ─── Shared styling classes aligned with Warm Ivory / Deep Teal ───────────
  const inputCls = 'w-full pl-10 pr-10 py-2.5 bg-[#F4F2ED] dark:bg-[#121817] border border-[#E5E1D8] dark:border-[#283735] rounded-xl text-xs sm:text-sm text-[#202B2A] dark:text-[#F4F2ED] placeholder-[#68736E]/60 focus:outline-none focus:border-[#247A68] focus:ring-1 focus:ring-[#247A68]/40 transition-all';
  const labelCls = 'block text-xs font-bold text-[#202B2A] dark:text-[#F4F2ED] mb-1.5';

  const strength = getPasswordStrength(mode === 'register' ? regPassword : newPassword);

  return (
    <div className="min-h-screen bg-[#F4F2ED] dark:bg-[#121817] flex items-center justify-center p-4 transition-colors">
      <div className="w-full max-w-md bg-white dark:bg-[#1B2423] border border-[#E5E1D8] dark:border-[#283735] rounded-3xl p-6 sm:p-8 shadow-xl shadow-black/5 space-y-6">

        {/* ── Top Back to Home Button ────────────────────────────────────── */}
        {onBackToLanding && (
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={onBackToLanding}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#68736E] dark:text-[#9AA7A3] hover:text-[#247A68] dark:hover:text-[#2D937E] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Home</span>
            </button>
            <span className="text-[10px] font-mono uppercase tracking-wider text-[#68736E] dark:text-[#9AA7A3]">
              DocGuard AI
            </span>
          </div>
        )}

        {/* ── Brand Header ──────────────────────────────────────────────── */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-[#247A68] text-white flex items-center justify-center mx-auto shadow-md shadow-[#247A68]/20">
            <ShieldCheck className="w-8 h-8 stroke-[2.2]" />
          </div>
          <h2 className="text-2xl font-black text-[#202B2A] dark:text-[#F4F2ED] tracking-tight">
            DocGuard <span className="text-[#247A68] dark:text-[#2D937E]">AI</span>
          </h2>
          <p className="text-[11px] text-[#68736E] dark:text-[#9AA7A3] font-mono tracking-widest uppercase">
            {mode === 'login'    && 'Secure Researcher Access'}
            {mode === 'register' && 'Institutional Account Registration'}
            {mode === 'forgot'   && 'Account Recovery'}
            {mode === 'reset'    && 'Create New Password'}
          </p>
        </div>

        {/* ── Tab Switcher ──────────────────────────────────────────────── */}
        {['login', 'register'].includes(mode) && (
          <div className="grid grid-cols-2 p-1 bg-[#F4F2ED] dark:bg-[#121817] rounded-2xl border border-[#E5E1D8] dark:border-[#283735] text-xs font-bold">
            <button type="button" onClick={() => switchMode('login')}
              className={`py-2.5 rounded-xl transition-all cursor-pointer ${mode === 'login' ? 'bg-[#247A68] text-white shadow-sm' : 'text-[#68736E] dark:text-[#9AA7A3] hover:text-[#202B2A] dark:hover:text-[#F4F2ED]'}`}>
              Sign In
            </button>
            <button type="button" onClick={() => switchMode('register')}
              className={`py-2.5 rounded-xl transition-all cursor-pointer ${mode === 'register' ? 'bg-[#247A68] text-white shadow-sm' : 'text-[#68736E] dark:text-[#9AA7A3] hover:text-[#202B2A] dark:hover:text-[#F4F2ED]'}`}>
              Create Account
            </button>
          </div>
        )}

        {/* ── Error / Success Callouts ──────────────────────────────────── */}
        {errorMessage && (
          <div className="p-3.5 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/70 rounded-xl text-rose-700 dark:text-rose-300 text-xs flex items-start gap-2.5 animate-fadeIn">
            <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
            <p className="leading-snug">{errorMessage}</p>
          </div>
        )}
        {successMessage && (
          <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/70 rounded-xl text-emerald-700 dark:text-emerald-300 text-xs flex items-start gap-2.5 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            <p className="leading-snug">{successMessage}</p>
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════════════
            1. LOGIN FORM
        ═══════════════════════════════════════════════════════════════ */}
        {mode === 'login' && (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className={labelCls}>Institutional Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#68736E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input type="email" required value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="researcher@institution.edu"
                  className={inputCls} style={{ paddingRight: '1rem' }} />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className={labelCls} style={{ marginBottom: 0 }}>Password</label>
                <button type="button" onClick={() => switchMode('forgot')}
                  className="text-[11px] font-semibold text-[#247A68] dark:text-[#2D937E] hover:underline transition-colors cursor-pointer">
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#68736E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input type={showLoginPass ? 'text' : 'password'} required value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className={inputCls} />
                <button type="button" onClick={() => setShowLoginPass(!showLoginPass)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#68736E] hover:text-[#202B2A] dark:hover:text-[#F4F2ED] cursor-pointer">
                  {showLoginPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={isLoading}
              className="w-full py-3 bg-[#247A68] hover:bg-[#1D6455] active:bg-[#195346] text-white font-extrabold text-sm rounded-xl shadow-md shadow-[#247A68]/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2">
              {isLoading ? <><Loader2 className="w-4 h-4 animate-spin" /><span>Signing In...</span></>
                : <><span>Sign In to Dashboard</span><ArrowRight className="w-4 h-4" /></>}
            </button>
          </form>
        )}

        {/* ═══════════════════════════════════════════════════════════════
            2. REGISTER FORM
        ═══════════════════════════════════════════════════════════════ */}
        {mode === 'register' && (
          <form onSubmit={handleRegister} className="space-y-3.5">
            <div>
              <label className={labelCls}>Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 text-[#68736E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input type="text" required value={regName} onChange={(e) => setRegName(e.target.value)}
                  placeholder="e.g. Dr. Jane Smith" className={inputCls} style={{ paddingRight: '1rem' }} />
              </div>
            </div>
            <div>
              <label className={labelCls}>Institutional Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#68736E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input type="email" required value={regEmail} onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="researcher@institution.edu" className={inputCls} style={{ paddingRight: '1rem' }} />
              </div>
            </div>
            <div>
              <label className={labelCls}>Password <span className="text-[#68736E] font-normal">(min. 8 characters)</span></label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#68736E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input type={showRegPass ? 'text' : 'password'} required value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="••••••••••••" className={inputCls} />
                <button type="button" onClick={() => setShowRegPass(!showRegPass)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#68736E] hover:text-[#202B2A] dark:hover:text-[#F4F2ED] cursor-pointer">
                  {showRegPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {/* Password strength bar */}
              {regPassword && (
                <div className="mt-2 space-y-1">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4].map((s) => (
                      <div key={s}
                        className={`flex-1 h-1 rounded-full transition-all duration-300 ${strength.score >= s ? strength.color : 'bg-[#E5E1D8] dark:bg-[#283735]'}`} />
                    ))}
                  </div>
                  <p className="text-[11px] text-[#68736E] dark:text-[#9AA7A3]">
                    Strength: <span className="font-bold text-[#202B2A] dark:text-[#F4F2ED]">{strength.label}</span>
                  </p>
                </div>
              )}
            </div>
            <div>
              <label className={labelCls}>Confirm Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#68736E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input type="password" required value={regConfirmPassword}
                  onChange={(e) => setRegConfirmPassword(e.target.value)}
                  placeholder="••••••••••••" className={inputCls} />
              </div>
              {regConfirmPassword && regPassword !== regConfirmPassword && (
                <p className="text-[11px] text-rose-500 mt-1">Passwords do not match</p>
              )}
            </div>
            <button type="submit" disabled={isLoading}
              className="w-full py-3 bg-[#247A68] hover:bg-[#1D6455] text-white font-extrabold text-sm rounded-xl shadow-md shadow-[#247A68]/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2">
              {isLoading ? <><Loader2 className="w-4 h-4 animate-spin" /><span>Registering...</span></>
                : <><span>Create Researcher Account</span><ArrowRight className="w-4 h-4" /></>}
            </button>
          </form>
        )}

        {/* ═══════════════════════════════════════════════════════════════
            3. FORGOT PASSWORD FORM
        ═══════════════════════════════════════════════════════════════ */}
        {mode === 'forgot' && (
          <form onSubmit={handleForgotPassword} className="space-y-4">
            <div className="p-3.5 bg-[#F4F2ED] dark:bg-[#121817] border border-[#E5E1D8] dark:border-[#283735] rounded-xl">
              <p className="text-xs text-[#68736E] dark:text-[#9AA7A3] leading-relaxed">
                Enter your registered email address. If the account exists, you'll receive a secure password reset link in your inbox within a few minutes.
              </p>
            </div>

            <div>
              <label className={labelCls}>Registered Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#68736E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input type="email" required value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="researcher@institution.edu"
                  className={inputCls} style={{ paddingRight: '1rem' }} />
              </div>
            </div>

            <button type="submit" disabled={isLoading}
              className="w-full py-3 bg-[#247A68] hover:bg-[#1D6455] text-white font-extrabold text-sm rounded-xl shadow-md shadow-[#247A68]/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50">
              {isLoading
                ? <><Loader2 className="w-4 h-4 animate-spin" /><span>Sending Reset Link...</span></>
                : <><Mail className="w-4 h-4" /><span>Send Password Reset Link</span></>}
            </button>

            <div className="text-center pt-1">
              <button type="button" onClick={() => switchMode('login')}
                className="text-xs font-semibold text-[#68736E] dark:text-[#9AA7A3] hover:text-[#202B2A] dark:hover:text-[#F4F2ED] transition-colors cursor-pointer">
                ← Back to Sign In
              </button>
            </div>
          </form>
        )}

        {/* ═══════════════════════════════════════════════════════════════
            4. RESET PASSWORD FORM (token from URL, never from input)
        ═══════════════════════════════════════════════════════════════ */}
        {mode === 'reset' && (
          <form onSubmit={handleResetPassword} className="space-y-3.5">
            <div className="p-3.5 bg-[#F4F2ED] dark:bg-[#121817] border border-[#E5E1D8] dark:border-[#283735] rounded-xl">
              <p className="text-xs text-[#68736E] dark:text-[#9AA7A3] leading-relaxed">
                Your reset link is valid. Enter a new password below to secure your account.
              </p>
            </div>

            <div>
              <label className={labelCls}>New Password <span className="text-[#68736E] font-normal">(min. 8 characters)</span></label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#68736E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input type={showNewPass ? 'text' : 'password'} required value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new secure password"
                  className={inputCls} />
                <button type="button" onClick={() => setShowNewPass(!showNewPass)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#68736E] hover:text-[#202B2A] dark:hover:text-[#F4F2ED] cursor-pointer">
                  {showNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {newPassword && (
                <div className="mt-2 space-y-1">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4].map((s) => (
                      <div key={s}
                        className={`flex-1 h-1 rounded-full transition-all duration-300 ${strength.score >= s ? strength.color : 'bg-[#E5E1D8] dark:bg-[#283735]'}`} />
                    ))}
                  </div>
                  <p className="text-[11px] text-[#68736E] dark:text-[#9AA7A3]">
                    Strength: <span className="font-bold text-[#202B2A] dark:text-[#F4F2ED]">{strength.label}</span>
                  </p>
                </div>
              )}
            </div>

            <div>
              <label className={labelCls}>Confirm New Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#68736E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input type={showConfirmPass ? 'text' : 'password'} required value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  placeholder="Confirm new password"
                  className={inputCls} />
                <button type="button" onClick={() => setShowConfirmPass(!showConfirmPass)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#68736E] hover:text-[#202B2A] dark:hover:text-[#F4F2ED] cursor-pointer">
                  {showConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {confirmNewPassword && newPassword !== confirmNewPassword && (
                <p className="text-[11px] text-rose-500 mt-1">Passwords do not match</p>
              )}
            </div>

            <button type="submit" disabled={isLoading}
              className="w-full py-3 bg-[#247A68] hover:bg-[#1D6455] text-white font-extrabold text-sm rounded-xl shadow-md shadow-[#247A68]/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2">
              {isLoading
                ? <><Loader2 className="w-4 h-4 animate-spin" /><span>Resetting Password...</span></>
                : <><ShieldCheck className="w-4 h-4" /><span>Reset Password</span></>}
            </button>

            <div className="text-center pt-1">
              <button type="button" onClick={() => switchMode('login')}
                className="text-xs font-semibold text-[#68736E] dark:text-[#9AA7A3] hover:text-[#202B2A] dark:hover:text-[#F4F2ED] transition-colors cursor-pointer">
                ← Back to Sign In
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
}
