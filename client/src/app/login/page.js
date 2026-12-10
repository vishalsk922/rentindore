'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Eye, EyeOff, KeyRound, LogIn, Mail, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '@/components/providers/AuthProvider';
import { getErrorMessage } from '@/lib/api';

const DEMO_ACCOUNTS = [
  { label: 'Student (Seeker)', email: 'student@rentindore.com', pass: 'Student@123' },
  { label: 'Property Owner', email: 'owner1@rentindore.com', pass: 'Owner@123' },
  { label: 'Admin', email: 'admin@rentindore.com', pass: 'Admin@123' },
];

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter both email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const loggedUser = await login(email.trim(), password);
      toast.success(`Welcome back, ${loggedUser.name.split(' ')[0]}!`);
      if (loggedUser.role === 'admin') router.push('/dashboard/admin');
      else if (loggedUser.role === 'owner') router.push('/dashboard/owner');
      else router.push('/dashboard/seeker');
    } catch (err) {
      const msg = getErrorMessage(err, 'Invalid email or password.');
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (acc) => {
    setEmail(acc.email);
    setPassword(acc.pass);
    setError('');
  };

  return (
    <div className="mx-auto flex min-h-[82vh] max-w-md items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full rounded-2xl border border-slate-200/80 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-[#0D2029] sm:p-8"
      >
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#14B8A6]/15 px-3 py-1 text-xs font-bold text-[#0F5257] dark:text-[#2DD4BF]">
            <Sparkles className="h-3.5 w-3.5" />
            RentIndore Account
          </span>
          <h1 className="mt-3 text-2xl font-extrabold text-[#0B2545] dark:text-white">
            Welcome Back
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Sign in to view your Smart Matches, wishlist, and visits
          </p>
        </div>

        {/* Demo quick-fill buttons */}
        <div className="mt-5 rounded-xl bg-[#F4F9F9] p-3 dark:bg-[#07141A]">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Quick Demo Login Fill:
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                type="button"
                onClick={() => fillDemo(acc)}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-[#0F5257] transition hover:border-[#14B8A6] dark:border-slate-700 dark:bg-[#0D2029] dark:text-[#2DD4BF]"
              >
                {acc.label}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-bold text-slate-700 dark:text-slate-200">
              Email Address
            </label>
            <div className="relative mt-1.5">
              <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@rentindore.com"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3 text-sm text-[#0B2545] focus:border-[#14B8A6] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-[#07141A] dark:text-white"
              />
            </div>
          </div>

          <div>
            <label htmlFor="login-password" className="block text-xs font-bold text-slate-700 dark:text-slate-200">
              Password
            </label>
            <div className="relative mt-1.5">
              <KeyRound className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                id="login-password"
                type={showPass ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-10 text-sm text-[#0B2545] focus:border-[#14B8A6] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-[#07141A] dark:text-white"
              />
              <button
                type="button"
                onClick={() => setShowPass((s) => !s)}
                aria-label={showPass ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
              >
                {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F5257] px-4 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#0B3E42] disabled:opacity-60 dark:bg-[#14B8A6] dark:text-[#07141A] dark:hover:bg-[#2DD4BF]"
          >
            <LogIn className="h-4 w-4" />
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-600 dark:text-slate-400">
          Don&apos;t have an account?{' '}
          <Link href="/register" className="font-bold text-[#0F5257] hover:underline dark:text-[#2DD4BF]">
            Create one free
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
