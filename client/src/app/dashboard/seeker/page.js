'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Calendar, Heart, Settings, Sparkles, User } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '@/lib/api';
import { useAuth } from '@/components/providers/AuthProvider';
import { formatINR } from '@/lib/constants';
import ListingCard from '@/components/listings/ListingCard';
import EmptyState from '@/components/common/EmptyState';

export default function SeekerDashboardPage() {
  const { user, loading: authLoading, updateUser } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);

  const [profileForm, setProfileForm] = useState({
    name: '',
    phone: '',
    budgetMax: 15000,
  });
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setLoading(false);
      return;
    }

    setProfileForm({
      name: user.name || '',
      phone: user.phone || '',
      budgetMax: user.preferences?.budgetMax || 15000,
    });

    (async () => {
      try {
        const [favRes, visitRes] = await Promise.all([
          api.get('/favorites'),
          api.get('/visits/mine'),
        ]);
        setFavorites(favRes.data.favorites || []);
        setVisits(visitRes.data.visits || []);
      } catch (err) {
        toast.error(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    })();
  }, [user, authLoading]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const { data } = await api.put('/auth/profile', {
        name: profileForm.name,
        phone: profileForm.phone,
        preferences: {
          ...user.preferences,
          budgetMax: Number(profileForm.budgetMax),
        },
      });
      updateUser(data.user);
      toast.success('Profile & budget updated!');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSavingProfile(false);
    }
  };

  if (!authLoading && !user) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-2xl font-extrabold">Please log in to view your Seeker Dashboard</h1>
        <Link href="/login" className="mt-4 inline-block rounded-xl bg-[#0F5257] px-6 py-2.5 text-sm font-bold text-white">
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#14B8A6]">
            <User className="h-4 w-4" />
            Seeker Dashboard
          </span>
          <h1 className="mt-1 text-2xl font-extrabold text-[#0B2545] dark:text-white sm:text-3xl">
            Welcome, {user?.name}
          </h1>
        </div>
        <Link
          href="/match"
          className="inline-flex items-center gap-2 rounded-xl bg-[#0F5257] px-4 py-2.5 text-xs font-extrabold text-white dark:bg-[#14B8A6] dark:text-[#07141A]"
        >
          <Sparkles className="h-4 w-4" />
          Update Smart Match Quiz
        </Link>
      </div>

      {/* Visit Requests & Profile Grid */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-[#0D2029]">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#0B2545] dark:text-white">
            <Calendar className="h-5 w-5 text-[#14B8A6]" />
            My Visit Requests ({visits.length})
          </h2>
          <div className="mt-4 space-y-3">
            {loading ? (
              <div className="h-24 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
            ) : visits.length === 0 ? (
              <p className="text-sm text-slate-500">
                No visit requests yet. Open any listing to schedule a visit with the owner!
              </p>
            ) : (
              visits.map((v) => (
                <div
                  key={v._id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-slate-100 bg-[#F4F9F9] p-4 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-[#07141A]"
                >
                  <div>
                    <Link
                      href={`/listings/${v.listing?._id}`}
                      className="text-sm font-extrabold text-[#0B2545] hover:text-[#14B8A6] dark:text-white"
                    >
                      {v.listing?.title || 'Listing'}
                    </Link>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {v.listing?.area} · {formatINR(v.listing?.rent)}/mo · Preferred:{' '}
                      {new Date(v.preferredDate).toLocaleDateString('en-IN')}
                    </p>
                    {v.message && (
                      <p className="mt-1 text-xs italic text-slate-500">&ldquo;{v.message}&rdquo;</p>
                    )}
                  </div>
                  <span
                    className={`inline-block w-fit rounded-full px-3 py-1 text-xs font-extrabold uppercase ${
                      v.status === 'accepted'
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : v.status === 'rejected'
                        ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                        : 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                    }`}
                  >
                    {v.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quick Profile & Budget Edit */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-[#0D2029]">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#0B2545] dark:text-white">
            <Settings className="h-5 w-5 text-[#14B8A6]" />
            Profile &amp; Preferences
          </h2>
          <form onSubmit={handleSaveProfile} className="mt-4 space-y-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                Full Name
              </label>
              <input
                type="text"
                required
                value={profileForm.name}
                onChange={(e) => setProfileForm((f) => ({ ...f, name: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-[#07141A]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                Phone Number
              </label>
              <input
                type="text"
                value={profileForm.phone}
                onChange={(e) => setProfileForm((f) => ({ ...f, phone: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-[#07141A]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                Max Monthly Budget ({formatINR(profileForm.budgetMax)})
              </label>
              <input
                type="range"
                min={4000}
                max={30000}
                step={500}
                value={profileForm.budgetMax}
                onChange={(e) => setProfileForm((f) => ({ ...f, budgetMax: Number(e.target.value) }))}
                className="mt-2 w-full accent-[#0F5257]"
              />
            </div>
            <button
              type="submit"
              disabled={savingProfile}
              className="w-full rounded-xl bg-[#0F5257] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[#0B3E42] dark:bg-[#14B8A6] dark:text-[#07141A]"
            >
              {savingProfile ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      </div>

      {/* Saved Wishlist */}
      <div>
        <h2 className="flex items-center gap-2 text-xl font-extrabold text-[#0B2545] dark:text-white">
          <Heart className="h-5 w-5 text-rose-500" />
          Saved Wishlist ({favorites.length})
        </h2>
        <div className="mt-5">
          {favorites.length === 0 ? (
            <EmptyState
              title="No saved properties yet"
              description="Tap the heart icon on listings you like to track them here."
              actionLabel="Browse Indore Rentals"
              actionHref="/listings"
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {favorites.map((l, idx) => (
                <ListingCard key={l._id} listing={l} index={idx} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
