'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  BadgeCheck,
  Building2,
  CalendarCheck,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '@/lib/api';
import { useAuth } from '@/components/providers/AuthProvider';
import { formatINR } from '@/lib/constants';

const CHART_COLORS = ['#0F5257', '#14B8A6', '#0B2545', '#2DD4BF', '#38BDF8'];

export default function AdminDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const [stats, setStats] = useState(null);
  const [areaStats, setAreaStats] = useState([]);
  const [typeStats, setTypeStats] = useState([]);
  const [listings, setListings] = useState([]);
  const [users, setUsers] = useState([]);
  const [tab, setTab] = useState('listings');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user || user.role !== 'admin') {
      setLoading(false);
      return;
    }

    (async () => {
      try {
        const [statsRes, listingsRes, usersRes] = await Promise.all([
          api.get('/admin/stats'),
          api.get('/admin/listings'),
          api.get('/admin/users'),
        ]);
        setStats(statsRes.data.stats);
        setAreaStats(statsRes.data.areaStats || []);
        setTypeStats(statsRes.data.typeStats || []);
        setListings(listingsRes.data.listings || []);
        setUsers(usersRes.data.users || []);
      } catch (err) {
        toast.error(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    })();
  }, [user, authLoading]);

  const toggleVerify = async (id, current) => {
    try {
      const { data } = await api.patch(`/admin/listings/${id}/verify`, {
        verified: !current,
      });
      setListings((prev) =>
        prev.map((l) => (l._id === id ? { ...l, verified: data.listing.verified } : l))
      );
      setStats((prev) =>
        prev
          ? {
              ...prev,
              verifiedListings: prev.verifiedListings + (data.listing.verified ? 1 : -1),
              unverifiedListings: prev.unverifiedListings + (data.listing.verified ? -1 : 1),
            }
          : prev
      );
      toast.success(data.message);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (!authLoading && (!user || user.role !== 'admin')) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <ShieldAlert className="mx-auto h-10 w-10 text-rose-500" />
        <h1 className="mt-3 text-2xl font-extrabold">Admin access required</h1>
        <p className="mt-2 text-sm text-slate-500">
          Log in as admin@rentindore.com / Admin@123 to inspect platform analytics and verify listings.
        </p>
        <Link href="/login" className="mt-4 inline-block rounded-xl bg-[#0F5257] px-6 py-2.5 text-sm font-bold text-white">
          Sign In as Admin
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-[#14B8A6]">
          Platform Administration
        </span>
        <h1 className="mt-1 text-2xl font-extrabold text-[#0B2545] dark:text-white sm:text-3xl">
          RentIndore Admin Control Center
        </h1>
      </div>

      {/* KPI Cards */}
      {stats && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { label: 'Total Users', value: stats.totalUsers, icon: Users },
            { label: 'Total Listings', value: stats.totalListings, icon: Building2 },
            { label: 'Verified Listings', value: stats.verifiedListings, icon: ShieldCheck },
            { label: 'Visit Requests', value: stats.totalVisits, icon: CalendarCheck },
          ].map((kpi) => {
            const Icon = kpi.icon;
            return (
              <div
                key={kpi.label}
                className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-[#0D2029]"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0F5257]/10 text-[#0F5257] dark:bg-[#14B8A6]/15 dark:text-[#2DD4BF]">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-2xl font-extrabold text-[#0B2545] dark:text-white">
                    {kpi.value}
                  </div>
                  <div className="text-xs font-semibold text-slate-500">{kpi.label}</div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-[#0D2029] lg:col-span-7">
          <h2 className="text-base font-extrabold text-[#0B2545] dark:text-white">
            Top Indore Localities (Listings Count)
          </h2>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={areaStats}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="area" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#14B8A6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-[#0D2029] lg:col-span-5">
          <h2 className="text-base font-extrabold text-[#0B2545] dark:text-white">
            Inventory by Property Type
          </h2>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={typeStats}
                  dataKey="count"
                  nameKey="type"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label={({ type, count }) => `${type} (${count})`}
                >
                  {typeStats.map((entry, idx) => (
                    <Cell key={entry.type} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Tabs: Listings Moderation & Users */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-[#0D2029]">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-4 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setTab('listings')}
            className={`rounded-xl px-4 py-2 text-xs font-extrabold transition ${
              tab === 'listings'
                ? 'bg-[#0F5257] text-white dark:bg-[#14B8A6] dark:text-[#07141A]'
                : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            All Listings ({listings.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('users')}
            className={`rounded-xl px-4 py-2 text-xs font-extrabold transition ${
              tab === 'users'
                ? 'bg-[#0F5257] text-white dark:bg-[#14B8A6] dark:text-[#07141A]'
                : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            All Users ({users.length})
          </button>
        </div>

        {loading ? (
          <p className="py-8 text-sm text-slate-500">Loading platform records...</p>
        ) : tab === 'listings' ? (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase text-slate-500 dark:border-slate-800">
                  <th className="py-3 pr-4">Listing</th>
                  <th className="py-3 pr-4">Area</th>
                  <th className="py-3 pr-4">Owner</th>
                  <th className="py-3 pr-4">Rent</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {listings.map((item) => (
                  <tr key={item._id}>
                    <td className="py-3 pr-4 font-bold">
                      <Link href={`/listings/${item._id}`} className="hover:text-[#14B8A6]">
                        {item.title}
                      </Link>
                    </td>
                    <td className="py-3 pr-4 text-slate-500">{item.area}</td>
                    <td className="py-3 pr-4 text-slate-500">{item.owner?.name || 'Owner'}</td>
                    <td className="py-3 pr-4 font-bold">{formatINR(item.rent)}</td>
                    <td className="py-3 pr-4">
                      {item.verified ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                          <BadgeCheck className="h-3.5 w-3.5" />
                          Verified
                        </span>
                      ) : (
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-700">
                          Unverified
                        </span>
                      )}
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => toggleVerify(item._id, item.verified)}
                        className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                          item.verified
                            ? 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200'
                            : 'bg-[#0F5257] text-white hover:bg-[#0B3E42] dark:bg-[#14B8A6] dark:text-[#07141A]'
                        }`}
                      >
                        {item.verified ? 'Unverify' : 'Verify Now'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase text-slate-500 dark:border-slate-800">
                  <th className="py-3 pr-4">Name</th>
                  <th className="py-3 pr-4">Email</th>
                  <th className="py-3 pr-4">Phone</th>
                  <th className="py-3 pr-4">Role</th>
                  <th className="py-3">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {users.map((u) => (
                  <tr key={u._id}>
                    <td className="py-3 pr-4 font-bold">{u.name}</td>
                    <td className="py-3 pr-4 text-slate-500">{u.email}</td>
                    <td className="py-3 pr-4 text-slate-500">{u.phone}</td>
                    <td className="py-3 pr-4">
                      <span className="rounded-full bg-[#14B8A6]/15 px-2.5 py-0.5 text-xs font-bold uppercase text-[#0F5257] dark:text-[#2DD4BF]">
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3 text-xs text-slate-500">
                      {new Date(u.createdAt).toLocaleDateString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
