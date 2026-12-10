'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Building2, KeyRound, Mail, Phone, User, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '@/components/providers/AuthProvider';
import { getErrorMessage } from '@/lib/api';

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'seeker',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.name.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await register(form);
      toast.success('Account created! Welcome to RentIndore.');
      if (created.role === 'owner') router.push('/dashboard/owner');
      else router.push('/match');
    } catch (err) {
      const msg = getErrorMessage(err, 'Registration failed.');
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[82vh] max-w-md items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full rounded-2xl border border-slate-200/80 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-[#0D2029] sm:p-8"
      >
        <div className="text-center">
          <h1 className="text-2xl font-extrabold text-[#0B2545] dark:text-white">
            Create Your Account
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Join Indore&apos;s zero-brokerage smart rental platform
          </p>
        </div>

        {/* Role selector */}
        <div className="mt-5 grid grid-cols-2 gap-2.5">
          {[
            { value: 'seeker', label: 'Find a Home', sub: 'Student / Tenant', icon: User },
            { value: 'owner', label: 'List Property', sub: 'Owner / Hostel', icon: Building2 },
          ].map((opt) => {
            const Icon = opt.icon;
            const active = form.role === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setForm((f) => ({ ...f, role: opt.value }))}
                className={`flex flex-col items-center rounded-xl border p-3 text-center transition ${
                  active
                    ? 'border-[#14B8A6] bg-[#14B8A6]/10 text-[#0F5257] dark:text-[#2DD4BF]'
                    : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-[#07141A] dark:text-slate-300'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="mt-1 text-xs font-extrabold">{opt.label}</span>
                <span className="text-[10px] opacity-80">{opt.sub}</span>
              </button>
            );
          })}
        </div>

        {error && (
          <div className="mt-4 rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
          <div>
            <label htmlFor="reg-name" className="block text-xs font-bold text-slate-700 dark:text-slate-200">
              Full Name
            </label>
            <div className="relative mt-1">
              <User className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                id="reg-name"
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Aarav Verma"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3 text-sm text-[#0B2545] focus:border-[#14B8A6] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-[#07141A] dark:text-white"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-xs font-bold text-slate-700 dark:text-slate-200">
              Email Address
            </label>
            <div className="relative mt-1">
              <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                id="reg-email"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3 text-sm text-[#0B2545] focus:border-[#14B8A6] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-[#07141A] dark:text-white"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-phone" className="block text-xs font-bold text-slate-700 dark:text-slate-200">
              Phone / WhatsApp Number
            </label>
            <div className="relative mt-1">
              <Phone className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                id="reg-phone"
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 98260 12345"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3 text-sm text-[#0B2545] focus:border-[#14B8A6] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-[#07141A] dark:text-white"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-pass" className="block text-xs font-bold text-slate-700 dark:text-slate-200">
              Password (min 6 characters)
            </label>
            <div className="relative mt-1">
              <KeyRound className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                id="reg-pass"
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Create a strong password"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3 text-sm text-[#0B2545] focus:border-[#14B8A6] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-[#07141A] dark:text-white"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F5257] px-4 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#0B3E42] disabled:opacity-60 dark:bg-[#14B8A6] dark:text-[#07141A] dark:hover:bg-[#2DD4BF]"
          >
            <UserPlus className="h-4 w-4" />
            {submitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-600 dark:text-slate-400">
          Already have an account?{' '}
          <Link href="/login" className="font-bold text-[#0F5257] hover:underline dark:text-[#2DD4BF]">
            Sign in
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
