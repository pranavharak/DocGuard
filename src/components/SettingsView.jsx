import React, { useState, useEffect, useRef } from 'react';
import { 
  User, 
  Lock, 
  Palette, 
  LogOut, 
  Camera, 
  Check, 
  Sun, 
  Moon, 
  ShieldCheck,
  Save,
  KeyRound,
  AlertCircle,
  Trash2,
  Loader2
} from 'lucide-react';
import { gsap } from 'gsap';
import { API_BASE_URL } from '../config';

export default function SettingsView({ isDarkMode, setIsDarkMode, username, onLogout }) {
  const [fullName, setFullName] = useState(username || 'Researcher');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('Document Verification Researcher');
  
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');

  const [isLoadingProfile, setIsLoadingProfile] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isUpdatingPass, setIsUpdatingPass] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileError, setProfileError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [accountError, setAccountError] = useState('');

  const containerRef = useRef(null);

  useEffect(() => {
    if (containerRef.current) {
      const cards = containerRef.current.querySelectorAll('.gsap-settings-card');
      gsap.fromTo(
        cards,
        { opacity: 0, y: 25 },
        { opacity: 1, y: 0, duration: 0.5, stagger: 0.1, ease: 'power2.out' }
      );
    }
  }, []);

  // Fetch real user profile on mount
  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem('docguard_token');
      if (!token) return;
      try {
        setIsLoadingProfile(true);
        const res = await fetch(`${API_BASE_URL}/api/user/profile`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        if (res.ok && data.user) {
          setFullName(data.user.name || '');
          setEmail(data.user.email || '');
          if (data.user.role) setRole(data.user.role);
        }
      } catch (err) {
        console.warn('Failed to fetch user profile:', err);
      } finally {
        setIsLoadingProfile(false);
      }
    };
    fetchProfile();
  }, []);

  const handleSaveProfile = async (e) => {
    if (e) e.preventDefault();
    setProfileSuccess('');
    setProfileError('');
    setIsSavingProfile(true);

    const token = localStorage.getItem('docguard_token');
    try {
      const res = await fetch(`${API_BASE_URL}/api/user/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ name: fullName, role })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to update profile');
      }
      localStorage.setItem('docguard_user', fullName);
      setProfileSuccess('Profile preferences saved successfully!');
      setTimeout(() => setProfileSuccess(''), 4000);
    } catch (err) {
      setProfileError(err.message);
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setPasswordSuccess('');
    setPasswordError('');

    if (!currentPass) {
      setPasswordError('Current password is required.');
      return;
    }
    if (!newPass) {
      setPasswordError('New password is required.');
      return;
    }
    if (newPass.length < 8) {
      setPasswordError('New password must be at least 8 characters.');
      return;
    }
    if (newPass !== confirmPass) {
      setPasswordError('New password and confirm password do not match.');
      return;
    }

    setIsUpdatingPass(true);
    const token = localStorage.getItem('docguard_token');
    try {
      const res = await fetch(`${API_BASE_URL}/api/user/change-password`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ currentPassword: currentPass, newPassword: newPass })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to change password');
      }
      setPasswordSuccess('Password updated successfully!');
      setCurrentPass('');
      setNewPass('');
      setConfirmPass('');
      setTimeout(() => setPasswordSuccess(''), 4000);
    } catch (err) {
      setPasswordError(err.message);
    } finally {
      setIsUpdatingPass(false);
    }
  };

  const handleDeleteAccount = async () => {
    setAccountError('');
    setIsDeletingAccount(true);
    const token = localStorage.getItem('docguard_token');
    try {
      const res = await fetch(`${API_BASE_URL}/api/user/account`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to delete account');
      }
      setShowDeleteModal(false);
      if (onLogout) onLogout();
    } catch (err) {
      setAccountError(err.message);
      setIsDeletingAccount(false);
    }
  };

  const handleUserLogout = async () => {
    try {
      await fetch(`${API_BASE_URL}/logout`, { method: 'POST' }).catch(() => null);
    } finally {
      if (onLogout) onLogout();
    }
  };

  const initials = fullName
    ? fullName.split(' ').map(n => n[0]).filter(Boolean).slice(0, 2).join('').toUpperCase()
    : 'DG';

  return (
    <div ref={containerRef} className="space-y-6 animate-fadeIn pb-12">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#202B2A] dark:text-[#F4F2ED] tracking-tight">
            Settings & Preferences
          </h1>
          <p className="text-xs sm:text-sm text-[#68736E] dark:text-[#9AA7A3] mt-1">
            Manage your researcher profile, account credentials, theme preference, and active sessions.
          </p>
        </div>

        <button
          type="button"
          disabled={isSavingProfile}
          onClick={handleSaveProfile}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#247A68] hover:bg-[#1D6455] text-white font-extrabold text-xs sm:text-sm rounded-xl shadow-md shadow-[#247A68]/20 transition-all cursor-pointer self-start sm:self-auto disabled:opacity-60"
        >
          {isSavingProfile ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4 stroke-[3]" />}
          <span>{isSavingProfile ? 'Saving...' : 'Save All Changes'}</span>
        </button>
      </div>

      {profileSuccess && (
        <div className="bg-[#788C72]/15 border border-[#788C72]/30 p-4 rounded-2xl text-xs font-bold text-[#788C72] dark:text-[#8DA386] flex items-center gap-2 animate-fadeIn">
          <ShieldCheck className="w-5 h-5 text-[#788C72] shrink-0" />
          <span>{profileSuccess}</span>
        </div>
      )}

      {profileError && (
        <div className="bg-[#D97757]/15 border border-[#D97757]/30 p-4 rounded-2xl text-xs font-bold text-[#D97757] flex items-center gap-2 animate-fadeIn">
          <AlertCircle className="w-5 h-5 text-[#D97757] shrink-0" />
          <span>{profileError}</span>
        </div>
      )}

      {/* 2x2 Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* CARD 1: PROFILE INFORMATION */}
        <div className="gsap-settings-card bg-white dark:bg-[#1B2423] border border-[#E5E1D8] dark:border-[#283735] rounded-3xl p-6 shadow-sm transition-colors flex flex-col justify-between space-y-6">
          <div className="space-y-5">
            
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#247A68]/15 text-[#247A68] dark:text-[#2D937E] flex items-center justify-center shrink-0">
                <User className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-[#202B2A] dark:text-[#F4F2ED] text-base">
                  Profile Information
                </h3>
                <p className="text-xs text-[#68736E] dark:text-[#9AA7A3]">
                  Personal identification details associated with your forensic verification sign-offs.
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              {/* Avatar */}
              <div className="flex items-center gap-4 pt-2">
                <div className="relative group">
                  <div className="w-20 h-20 rounded-2xl bg-[#247A68] text-white flex items-center justify-center font-bold text-xl overflow-hidden shadow-md ring-2 ring-[#E5E1D8] dark:ring-[#283735]">
                    <span className="font-mono text-base font-bold text-white tracking-widest">{initials}</span>
                  </div>
                </div>

                <div className="text-xs text-slate-500 space-y-0.5">
                  <p className="font-bold text-[#202B2A] dark:text-[#F4F2ED]">Researcher Avatar</p>
                  <p className="text-[11px] text-[#68736E] dark:text-[#9AA7A3]">Automatically generated from your profile initials</p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#202B2A] dark:text-[#F4F2ED] mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  placeholder="Enter your full name"
                  className="w-full px-3.5 py-2.5 bg-[#F4F2ED] dark:bg-[#121817] border border-[#E5E1D8] dark:border-[#283735] rounded-xl text-xs sm:text-sm font-semibold text-[#202B2A] dark:text-[#F4F2ED] focus:outline-none focus:border-[#247A68]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#202B2A] dark:text-[#F4F2ED] mb-1">
                  Institutional Email (Read-only)
                </label>
                <input
                  type="email"
                  value={email}
                  disabled
                  className="w-full px-3.5 py-2.5 bg-[#F4F2ED]/50 dark:bg-[#121817]/40 border border-[#E5E1D8]/60 dark:border-[#283735]/60 rounded-xl text-xs sm:text-sm font-semibold text-[#68736E] dark:text-[#9AA7A3] cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#202B2A] dark:text-[#F4F2ED] mb-1">
                  Role & Affiliation
                </label>
                <input
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="e.g. Document Verification Officer • Academic Office"
                  className="w-full px-3.5 py-2.5 bg-[#F4F2ED] dark:bg-[#121817] border border-[#E5E1D8] dark:border-[#283735] rounded-xl text-xs sm:text-sm font-semibold text-[#202B2A] dark:text-[#F4F2ED] focus:outline-none focus:border-[#247A68]"
                />
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={isSavingProfile}
                  className="px-5 py-2.5 bg-[#247A68] hover:bg-[#1D6455] text-white font-bold text-xs rounded-xl shadow-md shadow-[#247A68]/20 transition-colors disabled:opacity-60 cursor-pointer flex items-center gap-2"
                >
                  {isSavingProfile && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Changes</span>
                </button>
              </div>
            </form>

          </div>
        </div>

        {/* CARD 2: SECURITY & PASSWORD */}
        <div className="gsap-settings-card bg-white dark:bg-[#1B2423] border border-[#E5E1D8] dark:border-[#283735] rounded-3xl p-6 shadow-sm transition-colors flex flex-col justify-between space-y-6">
          <div className="space-y-5">
            
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#247A68]/15 text-[#247A68] dark:text-[#2D937E] flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-[#202B2A] dark:text-[#F4F2ED] text-base">
                  Security & Password
                </h3>
                <p className="text-xs text-[#68736E] dark:text-[#9AA7A3]">
                  Manage account access credentials and master password.
                </p>
              </div>
            </div>

            {passwordSuccess && (
              <div className="bg-[#788C72]/15 border border-[#788C72]/30 p-3 rounded-xl text-xs font-bold text-[#788C72] dark:text-[#8DA386] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#788C72] shrink-0" />
                <span>{passwordSuccess}</span>
              </div>
            )}

            {passwordError && (
              <div className="bg-[#D97757]/15 border border-[#D97757]/30 p-3 rounded-xl text-xs font-bold text-[#D97757] flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-[#D97757] shrink-0" />
                <span>{passwordError}</span>
              </div>
            )}

            <form onSubmit={handleUpdatePassword} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#202B2A] dark:text-[#F4F2ED] mb-1">
                  Current Password
                </label>
                <input
                  type="password"
                  value={currentPass}
                  onChange={(e) => setCurrentPass(e.target.value)}
                  placeholder="Enter current password"
                  required
                  className="w-full px-3.5 py-2.5 bg-[#F4F2ED] dark:bg-[#121817] border border-[#E5E1D8] dark:border-[#283735] rounded-xl text-xs sm:text-sm font-semibold text-[#202B2A] dark:text-[#F4F2ED] focus:outline-none focus:border-[#247A68]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#202B2A] dark:text-[#F4F2ED] mb-1">
                  New Password (min. 8 characters)
                </label>
                <input
                  type="password"
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  placeholder="Enter new secure password"
                  required
                  className="w-full px-3.5 py-2.5 bg-[#F4F2ED] dark:bg-[#121817] border border-[#E5E1D8] dark:border-[#283735] rounded-xl text-xs sm:text-sm text-[#202B2A] dark:text-[#F4F2ED] placeholder-[#68736E]/60 focus:outline-none focus:border-[#247A68]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#202B2A] dark:text-[#F4F2ED] mb-1">
                  Confirm Password
                </label>
                <input
                  type="password"
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                  placeholder="Confirm new password"
                  required
                  className="w-full px-3.5 py-2.5 bg-[#F4F2ED] dark:bg-[#121817] border border-[#E5E1D8] dark:border-[#283735] rounded-xl text-xs sm:text-sm text-[#202B2A] dark:text-[#F4F2ED] placeholder-[#68736E]/60 focus:outline-none focus:border-[#247A68]"
                />
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={isUpdatingPass}
                  className="px-5 py-2.5 bg-[#247A68] hover:bg-[#1D6455] text-white font-bold text-xs rounded-xl shadow-md transition-colors disabled:opacity-60 cursor-pointer flex items-center gap-2"
                >
                  {isUpdatingPass && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Update Password</span>
                </button>
              </div>
            </form>

          </div>
        </div>

        {/* CARD 3: APPEARANCE & THEME */}
        <div className="gsap-settings-card bg-white dark:bg-[#1B2423] border border-[#E5E1D8] dark:border-[#283735] rounded-3xl p-6 shadow-sm transition-colors flex flex-col justify-between space-y-6">
          <div className="space-y-5">
            
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#247A68]/15 text-[#247A68] dark:text-[#2D937E] flex items-center justify-center shrink-0">
                <Palette className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-[#202B2A] dark:text-[#F4F2ED] text-base">
                  Appearance & Theme
                </h3>
                <p className="text-xs text-[#68736E] dark:text-[#9AA7A3]">
                  Choose your preferred visual theme for DocGuard AI.
                </p>
              </div>
            </div>

            {/* Light Mode vs Dark Mode Theme Selector Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Light Mode Option */}
              <button
                type="button"
                onClick={() => setIsDarkMode(false)}
                className={`p-4 rounded-2xl border-2 text-left transition-all space-y-3 cursor-pointer ${
                  !isDarkMode
                    ? 'border-[#247A68] bg-[#247A68]/10 ring-2 ring-[#247A68]/20 shadow-md'
                    : 'border-[#E5E1D8] dark:border-[#283735] hover:border-slate-300 dark:hover:border-slate-700 bg-[#F4F2ED]/50 dark:bg-[#121817]/40'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 font-bold text-xs text-[#202B2A] dark:text-[#F4F2ED]">
                    <Sun className="w-4 h-4 text-[#D6A34A]" />
                    <span>Light Mode</span>
                  </div>
                  <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md ${
                    !isDarkMode ? 'bg-[#247A68] text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-400'
                  }`}>
                    {!isDarkMode ? 'Selected' : 'Preview'}
                  </span>
                </div>

                {/* Light Mode Diagram Illustration */}
                <div className="bg-[#F4F2ED] border border-[#E5E1D8] rounded-xl p-2.5 space-y-1.5 shadow-inner">
                  <div className="flex gap-1.5">
                    <div className="w-1/4 h-2 bg-[#202B2A] rounded"></div>
                    <div className="w-2/4 h-2 bg-[#247A68] rounded"></div>
                    <div className="w-1/4 h-2 bg-[#788C72] rounded"></div>
                  </div>
                  <div className="w-full h-8 bg-white border border-[#E5E1D8] rounded-lg p-1 space-y-1">
                    <div className="w-full h-2 bg-[#E5E1D8] rounded"></div>
                    <div className="w-3/4 h-2 bg-[#E5E1D8] rounded"></div>
                  </div>
                </div>

                <p className="text-[11px] text-[#68736E] dark:text-[#9AA7A3] leading-snug">
                  Warm Ivory & Deep Teal layout tuned for well-lit forensic review.
                </p>
              </button>

              {/* Dark Mode Option */}
              <button
                type="button"
                onClick={() => setIsDarkMode(true)}
                className={`p-4 rounded-2xl border-2 text-left transition-all space-y-3 cursor-pointer ${
                  isDarkMode
                    ? 'border-[#247A68] bg-[#247A68]/15 ring-2 ring-[#247A68]/20 shadow-md'
                    : 'border-[#E5E1D8] dark:border-[#283735] hover:border-slate-300 dark:hover:border-slate-700 bg-[#F4F2ED]/50 dark:bg-[#121817]/40'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 font-bold text-xs text-[#202B2A] dark:text-[#F4F2ED]">
                    <Moon className="w-4 h-4 text-[#2D937E]" />
                    <span>Dark Mode</span>
                  </div>
                  <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md ${
                    isDarkMode ? 'bg-[#247A68] text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-400'
                  }`}>
                    {isDarkMode ? 'Selected' : 'Preview'}
                  </span>
                </div>

                {/* Dark Mode Diagram Illustration */}
                <div className="bg-[#121817] border border-[#283735] rounded-xl p-2.5 space-y-1.5 shadow-inner">
                  <div className="flex gap-1.5">
                    <div className="w-1/4 h-2 bg-[#1B2423] rounded"></div>
                    <div className="w-2/4 h-2 bg-[#2D937E] rounded"></div>
                    <div className="w-1/4 h-2 bg-[#283735] rounded"></div>
                  </div>
                  <div className="w-full h-8 bg-[#1B2423] border border-[#283735] rounded-lg p-1 space-y-1">
                    <div className="w-full h-2 bg-[#283735] rounded"></div>
                    <div className="w-3/4 h-2 bg-[#283735] rounded"></div>
                  </div>
                </div>

                <p className="text-[11px] text-[#68736E] dark:text-[#9AA7A3] leading-snug">
                  Deep charcoal contrast for low-glare document inspection sessions.
                </p>
              </button>

            </div>

          </div>
        </div>

        {/* CARD 4: ACCOUNT & SESSION */}
        <div className="gsap-settings-card bg-white dark:bg-[#1B2423] border border-[#E5E1D8] dark:border-[#283735] rounded-3xl p-6 shadow-sm transition-colors flex flex-col justify-between space-y-6">
          <div className="space-y-5">
            
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#D97757]/15 text-[#D97757] flex items-center justify-center shrink-0">
                <LogOut className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-[#202B2A] dark:text-[#F4F2ED] text-base">
                  Account & Session
                </h3>
                <p className="text-xs text-[#68736E] dark:text-[#9AA7A3]">
                  Manage your active login session and account lifecycle.
                </p>
              </div>
            </div>

            <p className="text-xs text-[#68736E] dark:text-[#9AA7A3] leading-relaxed">
              Sign out of your active document verification session. All unsaved drafts or uncommitted notes will be securely closed.
            </p>

            {accountError && (
              <div className="bg-[#D97757]/15 border border-[#D97757]/30 p-3 rounded-xl text-xs font-bold text-[#D97757]">
                {accountError}
              </div>
            )}

            {/* Danger Zone: Delete Account */}
            <div className="pt-3 border-t border-[#E5E1D8] dark:border-[#283735]">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-[#D97757]">Danger Zone</h4>
                  <p className="text-[11px] text-[#68736E] dark:text-[#9AA7A3]">Permanently delete your account and all stored documents</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowDeleteModal(true)}
                  className="px-3 py-1.5 bg-[#D97757]/10 hover:bg-[#D97757]/20 text-[#D97757] border border-[#D97757]/30 text-xs font-bold rounded-lg transition-colors cursor-pointer"
                >
                  Delete Account
                </button>
              </div>
            </div>

          </div>

          <div className="pt-4 border-t border-[#E5E1D8] dark:border-[#283735] flex items-center justify-between gap-4">
            <div className="flex items-center gap-1.5 text-xs text-[#788C72] dark:text-[#8DA386] font-semibold">
              <ShieldCheck className="w-4 h-4" />
              <span>Session secured via TLS 1.3</span>
            </div>

            <button
              type="button"
              onClick={handleUserLogout}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-white dark:bg-[#1B2423] hover:bg-[#D97757]/10 border border-[#D97757]/30 text-[#D97757] font-extrabold text-xs rounded-xl transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Log Out</span>
            </button>
          </div>
        </div>

      </div>

      {/* Confirmation Modal for Delete Account */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white dark:bg-[#1B2423] border border-[#E5E1D8] dark:border-[#283735] rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#D97757]/15 text-[#D97757] flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-[#202B2A] dark:text-[#F4F2ED] text-base">
                  Confirm Account Deletion
                </h3>
                <p className="text-xs text-[#68736E] dark:text-[#9AA7A3]">
                  This action is irreversible.
                </p>
              </div>
            </div>

            <p className="text-xs text-[#68736E] dark:text-[#9AA7A3] leading-relaxed">
              Are you sure you want to delete your account? All your uploaded educational documents, tamper analysis logs, and forensic records will be permanently erased.
            </p>

            <div className="flex items-center justify-end gap-3 pt-3">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 text-xs font-bold text-[#68736E] dark:text-[#9AA7A3] hover:bg-[#F4F2ED] dark:hover:bg-[#121817] rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeletingAccount}
                onClick={handleDeleteAccount}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#D97757] hover:bg-[#C26647] text-white text-xs font-bold rounded-xl shadow-md transition-colors disabled:opacity-60 cursor-pointer"
              >
                {isDeletingAccount && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{isDeletingAccount ? 'Deleting...' : 'Yes, Delete My Account'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
