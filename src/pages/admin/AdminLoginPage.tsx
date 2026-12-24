import { useEffect, useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Loader2, Lock, ShieldCheck } from 'lucide-react';
import { NovaLogo } from '../../components/NovaLogo';
import { useStorefront } from '../../context/StorefrontContext';
import { isFirebaseClientConfigured, signInWithGoogle } from '../../lib/firebase';
import {
  firebaseLoginAdmin,
  getAuthStatus,
  loginAdmin,
  setupAdmin,
} from '../../services/adminApi';
import type { AdminUserSummary } from '../../types/admin';

interface AdminLoginPageProps {
  onAuthenticated: (user: AdminUserSummary) => void;
  onBackToStore: () => void;
}

export function AdminLoginPage({ onAuthenticated, onBackToStore }: AdminLoginPageProps) {
  const { settings } = useStorefront();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');
  const [setupRequired, setSetupRequired] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(true);

  useEffect(() => {
    document.title = 'Admin Login — Nova Jewels';
    getAuthStatus()
      .then((res) => {
        setSetupRequired(Boolean(res.setupRequired));
      })
      .catch(() => {
        setSetupRequired(false);
      })
      .finally(() => setCheckingStatus(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    if (setupRequired) {
      if (password.length < 10) {
        setError('Please choose a strong password with at least 10 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    setLoading(true);
    try {
      if (setupRequired) {
        const res = await setupAdmin(cleanEmail, password);
        onAuthenticated(res.user);
      } else {
        const res = await loginAdmin(cleanEmail, password, rememberMe);
        onAuthenticated(res.user);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Invalid email or password. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setGoogleLoading(true);
    try {
      const idToken = await signInWithGoogle();
      const res = await firebaseLoginAdmin(idToken, rememberMe);
      onAuthenticated(res.user);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to complete Google Sign-In. Please try again.'
      );
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0B0C] text-white flex flex-col">
      {/* Minimal Header */}
      <div className="px-6 py-5 flex items-center justify-between border-b border-[#1E1E24]">
        <NovaLogo
          tone="light"
          logoUrl={settings.branding.logoUrl}
          wordmark={settings.branding.headerWordmark}
        />
        <button
          type="button"
          onClick={onBackToStore}
          className="inline-flex items-center gap-2 text-xs text-[#A1A1AA] hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return to Storefront</span>
        </button>
      </div>

      {/* Centered Login Card */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md bg-[#121216] border border-[#27272A] p-7 sm:p-9 shadow-2xl space-y-6">
          <div className="space-y-2 text-center">
            <div className="w-11 h-11 mx-auto bg-[#1B1B21] border border-[#32323A] flex items-center justify-center mb-3">
              {setupRequired ? (
                <ShieldCheck className="w-5 h-5 text-[#E4E4E7]" strokeWidth={1.5} />
              ) : (
                <Lock className="w-5 h-5 text-[#E4E4E7]" strokeWidth={1.5} />
              )}
            </div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#A1A1AA]">
              Nova Jewels Atelier
            </p>
            <h1 className="font-display text-3xl font-medium text-white">
              {setupRequired ? 'Initial Admin Setup' : 'Admin Portal'}
            </h1>
            <p className="text-xs text-[#A1A1AA] leading-relaxed">
              {setupRequired
                ? 'Set your secure administrator password to lock and initialize the panel.'
                : 'Sign in with your authorized administrator credentials to manage the storefront.'}
            </p>
          </div>

          {checkingStatus ? (
            <div className="py-10 flex items-center justify-center text-[#A1A1AA]">
              <Loader2 className="w-5 h-5 animate-spin" />
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {error && (
                <div
                  role="alert"
                  className="px-3.5 py-2.5 bg-red-950/40 border border-red-900/70 text-xs text-red-200 leading-relaxed"
                >
                  {error}
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="admin-email"
                  className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#A1A1AA]"
                >
                  Email Address
                </label>
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="novajewels925@gmail.com"
                  className="w-full px-3.5 py-3 bg-[#0B0B0C] border border-[#2E2E34] text-sm text-white placeholder:text-[#52525B] focus:border-white focus:outline-none transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="admin-password"
                  className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#A1A1AA]"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={setupRequired ? 'new-password' : 'current-password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-3.5 pr-11 py-3 bg-[#0B0B0C] border border-[#2E2E34] text-sm text-white placeholder:text-[#52525B] focus:border-white focus:outline-none transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-0 top-0 bottom-0 w-11 flex items-center justify-center text-[#71717A] hover:text-white cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {setupRequired && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="admin-confirm-password"
                    className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#A1A1AA]"
                  >
                    Confirm Password
                  </label>
                  <input
                    id="admin-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full px-3.5 py-3 bg-[#0B0B0C] border border-[#2E2E34] text-sm text-white placeholder:text-[#52525B] focus:border-white focus:outline-none transition-colors"
                  />
                </div>
              )}

              {!setupRequired && (
                <div className="flex items-center justify-between pt-1">
                  <label className="inline-flex items-center gap-2 text-xs text-[#D4D4D8] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="accent-white w-3.5 h-3.5"
                    />
                    <span>Remember me for 30 days</span>
                  </label>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-white text-[#0B0B0C] text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#E4E4E7] transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{setupRequired ? 'Complete Setup & Sign In' : 'Secure Login'}</span>
              </button>

              {!setupRequired && isFirebaseClientConfigured && (
                <>
                  <div className="flex items-center gap-3 py-1">
                    <div className="h-px flex-1 bg-[#27272A]" />
                    <span className="text-[10px] uppercase tracking-widest text-[#71717A]">or</span>
                    <div className="h-px flex-1 bg-[#27272A]" />
                  </div>
                  <button
                    type="button"
                    disabled={googleLoading}
                    onClick={handleGoogleSignIn}
                    className="w-full py-3 border border-[#3F3F46] bg-[#18181D] text-white text-xs font-medium tracking-wide hover:bg-[#222229] transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {googleLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>Continue with Authorized Google Account</span>
                  </button>
                </>
              )}
            </form>
          )}

          <p className="text-[11px] text-[#71717A] text-center leading-relaxed pt-2 border-t border-[#1E1E24]">
            Protected by server-side session verification, rate limiting, and encrypted cookies.
          </p>
        </div>
      </div>
    </div>
  );
}
