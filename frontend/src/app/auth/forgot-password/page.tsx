'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Sprout, Mail, Lock, Eye, EyeOff, ArrowLeft,
  CheckCircle2, KeyRound, RefreshCw, ShieldCheck
} from 'lucide-react';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

// ── Step 1: Request Reset ────────────────────────────────────────────────────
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
      const res = await fetch(`${API}/api/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Request failed');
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
        <div className="w-12 h-12 bg-emerald-500/15 border border-emerald-500/30 rounded-2xl flex items-center justify-center">
          <KeyRound className="w-6 h-6 text-emerald-400" />
        </div>
        <div>
          <h1 className="text-xl font-black text-white">Forgot Password</h1>
          <p className="text-xs text-slate-400 mt-0.5">Enter your email to receive a password reset link</p>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-sm text-red-300">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Email Address</label>
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              id="forgot-email"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="farmer@example.com"
              className="w-full bg-slate-950/50 border border-slate-800 rounded-xl pl-12 pr-4 py-3.5 text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 transition-all"
              autoFocus
            />
          </div>
        </div>

        <button
          id="send-reset-btn"
          type="submit"
          disabled={loading}
          className="w-full bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50 shadow-lg shadow-emerald-900/30 mt-4"
        >
          {loading ? <RefreshCw className="w-5 h-5 animate-spin" /> : <><Mail className="w-5 h-5" /> Send Reset Link</>}
        </button>
      </form>
    </motion.div>
  );
}

// ── Step 2: Email Sent ───────────────────────────────────────────────────────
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
            If an account with that email exists, a password reset link has been sent.
          </p>
        </div>
        <div className="bg-slate-950/50 border border-slate-800 rounded-xl p-4 text-left">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Reset link expires in</p>
          <p className="text-2xl font-black text-white mt-0.5">1 Hour</p>
        </div>

        {devToken && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 text-left space-y-3">
            <p className="text-xs font-bold text-amber-400 uppercase tracking-wide">🧪 Dev Mode — Token Available</p>
            <p className="text-xs text-slate-400 font-mono break-all">{devToken}</p>
            <button
              id="dev-use-token-btn"
              onClick={() => onUseToken(devToken)}
              className="w-full bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/30 text-amber-300 font-bold text-xs py-2.5 rounded-xl transition-all"
            >
              Use Token to Reset Password →
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
}

// ── Step 3: Reset Password ───────────────────────────────────────────────────
function ResetStep({ token }: { token: string }) {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPass, setShowPass] = useState(false);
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
      const res = await fetch(`${API}/api/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Reset failed');
      setDone(true);
      setTimeout(() => router.push('/auth'), 3000);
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
        <h2 className="text-xl font-black text-white">Password Updated!</h2>
        <p className="text-sm text-slate-400">Your password has been reset. Redirecting to login…</p>
        <div className="w-8 h-8 border-2 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin mx-auto" />
      </motion.div>
    );
  }

  return (
    <motion.div key="reset" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 bg-emerald-500/15 border border-emerald-500/30 rounded-2xl flex items-center justify-center">
          <Lock className="w-6 h-6 text-emerald-400" />
        </div>
        <div>
          <h1 className="text-xl font-black text-white">Set New Password</h1>
          <p className="text-xs text-slate-400 mt-0.5">Choose a strong password for your account</p>
        </div>
      </div>

      {error && (
        <div className="mb-5 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-sm text-red-300">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 block">New Password</label>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              id="new-password"
              type={showPass ? 'text' : 'password'}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Min 8 characters"
              className="w-full bg-slate-950/50 border border-slate-800 rounded-xl pl-12 pr-12 py-3.5 text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 transition-all"
            />
            <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors">
              {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {password && (
            <div className="mt-2 space-y-1">
              <div className="flex gap-1">
                {[1,2,3,4].map(i => (
                  <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-300 ${i <= strength ? strengthColors[strength] : 'bg-slate-800'}`} />
                ))}
              </div>
              <p className={`text-[10px] font-bold ${strength <= 1 ? 'text-rose-400' : strength === 2 ? 'text-amber-400' : strength === 3 ? 'text-blue-400' : 'text-emerald-400'}`}>
                {strengthLabels[strength]} password
              </p>
            </div>
          )}
        </div>

        <div>
          <label className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 block">Confirm Password</label>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              id="confirm-password"
              type="password"
              value={confirm}
              onChange={e => setConfirm(e.target.value)}
              placeholder="Repeat your password"
              className={`w-full bg-slate-950/50 border rounded-xl pl-12 pr-4 py-3.5 text-white placeholder:text-slate-600 focus:outline-none transition-all ${
                confirm && confirm !== password ? 'border-rose-500 focus:border-rose-500' : 'border-slate-800 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20'
              }`}
            />
          </div>
          {confirm && confirm !== password && <p className="text-xs text-rose-400 mt-1">Passwords do not match</p>}
        </div>

        <button
          id="reset-password-btn"
          type="submit"
          disabled={loading || password !== confirm || password.length < 8}
          className="w-full bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 disabled:opacity-40 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-900/30 mt-4"
        >
          {loading ? <RefreshCw className="w-5 h-5 animate-spin" /> : <><ShieldCheck className="w-5 h-5" /> Reset Password</>}
        </button>
      </form>
    </motion.div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
function FarmerForgotPasswordContent() {
  const searchParams = useSearchParams();
  const [step, setStep] = useState<'forgot' | 'sent' | 'reset'>('forgot');
  const [devToken, setDevToken] = useState<string | undefined>();
  const [resetToken, setResetToken] = useState('');

  useEffect(() => {
    const tokenFromUrl = searchParams.get('token');
    if (tokenFromUrl) {
      setResetToken(tokenFromUrl);
      setStep('reset');
    }
  }, [searchParams]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-emerald-950/30 to-slate-950 flex items-center justify-center p-4">
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, rgba(255,255,255,0.15) 1px, transparent 0)`,
          backgroundSize: '40px 40px'
        }} />
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="relative w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-500/20 rounded-2xl border border-emerald-500/30 mb-4">
            <Sprout className="w-8 h-8 text-emerald-400" />
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">Krishi Sakha</h1>
          <p className="text-slate-400 text-sm mt-1">Your AI Agricultural Companion</p>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center gap-2 mb-6">
          {(['forgot', 'sent', 'reset'] as const).map((s, i) => (
            <React.Fragment key={s}>
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black transition-all ${
                step === s ? 'bg-emerald-500 text-white scale-110' :
                (['forgot', 'sent', 'reset'].indexOf(step) > i) ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                'bg-slate-800 text-slate-600'
              }`}>
                {(['forgot', 'sent', 'reset'].indexOf(step) > i) ? '✓' : i + 1}
              </div>
              {i < 2 && <div className={`flex-1 h-px ${(['forgot', 'sent', 'reset'].indexOf(step) > i) ? 'bg-emerald-500/40' : 'bg-slate-800'}`} />}
            </React.Fragment>
          ))}
        </div>

        {/* Card */}
        <div className="bg-slate-900/80 backdrop-blur-2xl rounded-3xl border border-slate-800/80 p-8 shadow-2xl">
          <AnimatePresence mode="wait">
            {step === 'forgot' && <ForgotStep onSuccess={(t) => { setDevToken(t); setStep('sent'); }} />}
            {step === 'sent' && <SentStep devToken={devToken} onUseToken={(t) => { setResetToken(t); setStep('reset'); }} />}
            {step === 'reset' && <ResetStep token={resetToken} />}
          </AnimatePresence>
        </div>

        <div className="mt-6 text-center">
          <Link href="/auth" className="flex items-center justify-center gap-2 text-xs text-slate-600 hover:text-slate-400 transition-colors">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Login
          </Link>
        </div>

        <p className="text-center text-slate-600 text-xs mt-4">
          Empowering the hands that feed the nation 🌾
        </p>
      </motion.div>
    </div>
  );
}

export default function FarmerForgotPasswordPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" />
      </div>
    }>
      <FarmerForgotPasswordContent />
    </Suspense>
  );
}
