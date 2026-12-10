'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Heart } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '@/lib/api';
import { useAuth } from '@/components/providers/AuthProvider';
import ListingCard from '@/components/listings/ListingCard';
import SkeletonCard from '@/components/common/SkeletonCard';
import EmptyState from '@/components/common/EmptyState';

export default function FavoritesPage() {
  const { user, loading: authLoading, favoriteIds } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setLoading(false);
      return;
    }

    let active = true;
    (async () => {
      try {
        const { data } = await api.get('/favorites');
        if (active) setFavorites(data.favorites || []);
      } catch (err) {
        if (active) toast.error(getErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [user, authLoading, favoriteIds]);

  if (!authLoading && !user) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-500 dark:bg-rose-950/40">
          <Heart className="h-7 w-7" />
        </div>
        <h1 className="mt-4 text-2xl font-extrabold text-[#0B2545] dark:text-white">
          Sign in to view your Wishlist
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Save your favorite PGs and flats across Indore and access them from any device.
        </p>
        <Link
          href="/login"
          className="mt-6 inline-block rounded-xl bg-[#0F5257] px-6 py-2.5 text-sm font-bold text-white"
        >
          Log In Now
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-rose-500">
          <Heart className="h-4 w-4 fill-current" />
          Your Saved Homes
        </span>
        <h1 className="mt-1 text-2xl font-extrabold text-[#0B2545] dark:text-white sm:text-3xl">
          Wishlist ({favorites.length})
        </h1>
      </div>

      <div className="mt-8">
        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : favorites.length === 0 ? (
          <EmptyState
            title="Your wishlist is empty"
            description="Tap the heart icon on any listing in Explore or Smart Match to save it here."
            actionLabel="Explore Rentals"
            actionHref="/listings"
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {favorites.map((listing, idx) => (
              <ListingCard key={listing._id} listing={listing} index={idx} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
