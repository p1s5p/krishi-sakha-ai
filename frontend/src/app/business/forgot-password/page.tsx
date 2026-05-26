'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Building2, Mail, Lock, Eye, EyeOff, ArrowLeft,
  CheckCircle2, KeyRound, RefreshCw, ShieldCheck, Sprout
} from 'lucide-react';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

// ── Step 1: Request Reset Email ──────────────────────────────────────────────
function ForgotStep({ onSuccess }: { onSuccess: (token?: string) => void }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) { setError('Please enter your email address.'); return; }
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API}/api/business/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Request failed');
      // In dev mode, the API returns the token directly so we can skip email
      onSuccess(data.reset_token);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div key="forgot" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 bg-purple-500/15 border border-purple-500/30 rounded-2xl flex items-center justify-center">
          <KeyRound className="w-6 h-6 text-purple-400" />
        </div>
        <div>
          <h1 className="text-xl font-black text-white">Forgot Password</h1>
          <p className="text-xs text-slate-400 mt-0.5">Enter your business email to get a reset link</p>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-sm text-rose-300">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Business Email</label>
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              id="forgot-email"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="contact@yourcompany.com"
              className="w-full bg-slate-800/50 border border-slate-700 focus:border-purple-500 rounded-2xl pl-11 pr-4 py-3.5 text-sm text-white outline-none transition-colors placeholder:text-slate-600"
              autoFocus
            />
          </div>
        </div>

        <button
          id="send-reset-btn"
          type="submit"
          disabled={loading}
          className="w-full bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-black py-4 rounded-2xl transition-all shadow-lg shadow-purple-600/20 flex items-center justify-center gap-3 mt-6"
        >
          {loading
            ? <RefreshCw className="w-5 h-5 animate-spin" />
            : <><Mail className="w-5 h-5" /> Send Reset Link</>
          }
        </button>
      </form>
    </motion.div>
  );
}

// ── Step 2: Email Sent Confirmation ──────────────────────────────────────────
function SentStep({ devToken, onUseToken }: { devToken?: string; onUseToken: (t: string) => void }) {
  return (
    <motion.div key="sent" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
      <div className="text-center space-y-4 py-4">
        <div className="w-16 h-16 bg-emerald-500/15 border border-emerald-500/30 rounded-3xl flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-8 h-8 text-emerald-400" />
        </div>
        <div>
          <h2 className="text-xl font-black text-white">Check Your Inbox</h2>
          <p className="text-sm text-slate-400 mt-2 leading-relaxed">
            If an account with that email exists, a password reset link has been sent. Check your spam folder too.
          </p>
        </div>
        <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-4 text-left space-y-1">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Reset link expires in</p>
          <p className="text-2xl font-black text-white">1 Hour</p>
        </div>

        {/* DEV MODE: show inline reset button if token is available */}
        {devToken && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 text-left space-y-3">
            <p className="text-xs font-bold text-amber-400 uppercase tracking-wide">🧪 Dev Mode — Token Available</p>
            <p className="text-xs text-slate-400 font-mono break-all">{devToken}</p>
            <button
              id="dev-use-token-btn"
              onClick={() => onUseToken(devToken)}
              className="w-full bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/30 text-amber-300 font-bold text-xs py-2.5 rounded-xl transition-all"
            >
              Use This Token to Reset Password →
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
}

// ── Step 3: Reset Password Form ───────────────────────────────────────────────
function ResetStep({ token }: { token: string }) {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const strength = password.length === 0 ? 0
    : password.length < 6 ? 1
    : password.length < 10 ? 2
    : /[A-Z]/.test(password) && /\d/.test(password) ? 4 : 3;

  const strengthLabels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  const strengthColors = ['', 'bg-rose-500', 'bg-amber-500', 'bg-blue-500', 'bg-emerald-500'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) { setError('Passwords do not match.'); return; }
    if (password.length < 8) { setError('Password must be at least 8 characters.'); return; }
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API}/api/business/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Reset failed');
      setDone(true);
      setTimeout(() => router.push('/business/login'), 3000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <motion.div key="done" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-6 space-y-4">
        <div className="w-16 h-16 bg-emerald-500/15 border border-emerald-500/30 rounded-3xl flex items-center justify-center mx-auto">
          <ShieldCheck className="w-8 h-8 text-emerald-400" />
        </div>
        <h2 className="text-xl font-black text-white">Password Reset!</h2>
        <p className="text-sm text-slate-400">Your password has been updated. Redirecting to login…</p>
        <div className="w-8 h-8 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mx-auto" />
      </motion.div>
    );
  }

  return (
    <motion.div key="reset" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 bg-purple-500/15 border border-purple-500/30 rounded-2xl flex items-center justify-center">
          <Lock className="w-6 h-6 text-purple-400" />
        </div>
        <div>
          <h1 className="text-xl font-black text-white">Set New Password</h1>
          <p className="text-xs text-slate-400 mt-0.5">Choose a strong password for your account</p>
        </div>
      </div>

      {error && (
        <div className="mb-5 p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-sm text-rose-300">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">New Password</label>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              id="new-password"
              type={showPass ? 'text' : 'password'}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Min 8 characters"
              className="w-full bg-slate-800/50 border border-slate-700 focus:border-purple-500 rounded-2xl pl-11 pr-12 py-3.5 text-sm text-white outline-none transition-colors placeholder:text-slate-600"
            />
            <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors">
              {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {password && (
            <div className="space-y-1.5 mt-2">
              <div className="flex gap-1">
                {[1,2,3,4].map(i => (
                  <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-300 ${i <= strength ? strengthColors[strength] : 'bg-slate-700'}`} />
                ))}
              </div>
              <p className={`text-[10px] font-bold ${strength <= 1 ? 'text-rose-400' : strength === 2 ? 'text-amber-400' : strength === 3 ? 'text-blue-400' : 'text-emerald-400'}`}>
                {strengthLabels[strength]} password
              </p>
            </div>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Confirm Password</label>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              id="confirm-password"
              type={showConfirm ? 'text' : 'password'}
              value={confirm}
              onChange={e => setConfirm(e.target.value)}
              placeholder="Repeat your password"
              className={`w-full bg-slate-800/50 border focus:border-purple-500 rounded-2xl pl-11 pr-12 py-3.5 text-sm text-white outline-none transition-colors placeholder:text-slate-600 ${
                confirm && confirm !== password ? 'border-rose-500' : 'border-slate-700'
              }`}
            />
            <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors">
              {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {confirm && confirm !== password && (
            <p className="text-xs text-rose-400">Passwords do not match</p>
          )}
        </div>

        <button
          id="reset-password-btn"
          type="submit"
          disabled={loading || password !== confirm || password.length < 8}
          className="w-full bg-purple-600 hover:bg-purple-500 disabled:opacity-40 text-white font-black py-4 rounded-2xl transition-all shadow-lg shadow-purple-600/20 flex items-center justify-center gap-3 mt-6"
        >
          {loading
            ? <RefreshCw className="w-5 h-5 animate-spin" />
            : <><ShieldCheck className="w-5 h-5" /> Reset Password</>
          }
        </button>
      </form>
    </motion.div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
function BusinessForgotPasswordContent() {
  const searchParams = useSearchParams();
  const [step, setStep] = useState<'forgot' | 'sent' | 'reset'>('forgot');
  const [devToken, setDevToken] = useState<string | undefined>();
  const [resetToken, setResetToken] = useState('');

  useEffect(() => {
    // Support direct link: /business/forgot-password?token=xxx
    const tokenFromUrl = searchParams.get('token');
    if (tokenFromUrl) {
      setResetToken(tokenFromUrl);
      setStep('reset');
    }
  }, [searchParams]);

  const handleForgotSuccess = (token?: string) => {
    setDevToken(token);
    setStep('sent');
  };

  const handleUseToken = (token: string) => {
    setResetToken(token);
    setStep('reset');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex items-center justify-center p-8">
      {/* Background */}
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-purple-900/15 via-slate-950 to-slate-950 pointer-events-none" />

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative w-full max-w-md">

        {/* Back Link */}
        <Link href="/business/login" className="flex items-center gap-2 text-slate-500 hover:text-white text-xs font-bold mb-8 transition-colors">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Login
        </Link>

        {/* Step indicator */}
        <div className="flex items-center gap-2 mb-6">
          {(['forgot', 'sent', 'reset'] as const).map((s, i) => (
            <React.Fragment key={s}>
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black transition-all ${
                step === s ? 'bg-purple-600 text-white scale-110' :
                (['forgot', 'sent', 'reset'].indexOf(step) > i) ? 'bg-emerald-500/30 text-emerald-400 border border-emerald-500/40' :
                'bg-slate-800 text-slate-600'
              }`}>
                {(['forgot', 'sent', 'reset'].indexOf(step) > i) ? '✓' : i + 1}
              </div>
              {i < 2 && <div className={`flex-1 h-px ${(['forgot', 'sent', 'reset'].indexOf(step) > i) ? 'bg-emerald-500/40' : 'bg-slate-800'}`} />}
            </React.Fragment>
          ))}
        </div>

        {/* Card */}
        <div className="bg-slate-900/60 backdrop-blur border border-slate-800 rounded-3xl p-8">
          <AnimatePresence mode="wait">
            {step === 'forgot' && <ForgotStep onSuccess={handleForgotSuccess} />}
            {step === 'sent' && <SentStep devToken={devToken} onUseToken={handleUseToken} />}
            {step === 'reset' && <ResetStep token={resetToken} />}
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="mt-6 text-center">
          <Link href="/os" className="flex items-center justify-center gap-2 text-xs text-slate-600 hover:text-slate-400 transition-colors">
            <Sprout className="w-3.5 h-3.5" /> Back to Farmer Dashboard
          </Link>
        </div>
      </motion.div>
    </div>
  );
}

export default function BusinessForgotPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-950 flex items-center justify-center"><div className="w-8 h-8 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" /></div>}>
      <BusinessForgotPasswordContent />
    </Suspense>
  );
}
