'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  BadgeCheck,
  ExternalLink,
  GitCompare,
  Heart,
  MapPin,
  Sparkles,
  Star,
} from 'lucide-react';
import ImageWithFallback from './ImageWithFallback';
import { useAuth } from '@/components/providers/AuthProvider';
import { useCompare } from '@/components/providers/CompareProvider';
import { formatINR } from '@/lib/constants';

export default function ListingCard({ listing, index = 0, showMatchScore = false }) {
  const { toggleFavorite, isFavorite } = useAuth();
  const { toggleCompare, isInCompare } = useCompare();

  const favorited = isFavorite(listing._id);
  const compared = isInCompare(listing._id);
  const matchScore = listing.match?.score;

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.28) }}
      whileHover={{ y: -5 }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card transition-shadow hover:shadow-soft dark:border-slate-800 dark:bg-[#0D2029]"
    >
      {/* Image Header */}
      <div className="relative h-48 w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
        <Link href={`/listings/${listing._id}`} className="block h-full w-full">
          <ImageWithFallback
            src={listing.images?.[0]}
            alt={listing.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        {/* Top Badges */}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {listing.verified && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#0F5257]/90 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
              <BadgeCheck className="h-3.5 w-3.5 text-[#2DD4BF]" />
              Verified
            </span>
          )}
          <span className="rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold text-[#0B2545] backdrop-blur-sm dark:bg-[#07141A]/85 dark:text-white">
            {listing.propertyType} · {listing.bhk}
          </span>
        </div>

        {/* Action Buttons (Heart & Compare) */}
        <div className="absolute right-3 top-3 flex items-center gap-1.5">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              toggleCompare(listing);
            }}
            title={compared ? 'Remove from Compare' : 'Add to Compare'}
            aria-label={compared ? 'Remove from Compare' : 'Add to Compare'}
            className={`flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-md transition ${
              compared
                ? 'bg-[#14B8A6] text-[#07141A]'
                : 'bg-white/85 text-slate-700 hover:bg-white dark:bg-[#07141A]/80 dark:text-slate-200'
            }`}
          >
            <GitCompare className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              toggleFavorite(listing._id);
            }}
            title={favorited ? 'Remove from Wishlist' : 'Save to Wishlist'}
            aria-label={favorited ? 'Remove from Wishlist' : 'Save to Wishlist'}
            className={`flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-md transition ${
              favorited
                ? 'bg-rose-500 text-white'
                : 'bg-white/85 text-slate-700 hover:bg-white dark:bg-[#07141A]/80 dark:text-slate-200'
            }`}
          >
            <Heart className={`h-4 w-4 ${favorited ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Bottom Corners: Representative image & Match Score */}
        <div className="pointer-events-none absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
          <span className="rounded-md bg-black/60 px-2 py-0.5 text-[10px] font-medium text-white/95 backdrop-blur-sm">
            Representative image
          </span>
          {(showMatchScore || typeof matchScore === 'number') && typeof matchScore === 'number' && (
            <span
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-extrabold text-white shadow-sm backdrop-blur-sm ${
                matchScore >= 80
                  ? 'bg-[#14B8A6]'
                  : matchScore >= 55
                  ? 'bg-amber-500'
                  : 'bg-rose-500'
              }`}
            >
              <Sparkles className="h-3 w-3" />
              {matchScore}% Match
            </span>
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1 font-semibold text-[#0F5257] dark:text-[#2DD4BF]">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{listing.area}</span>
              {listing.approximateLocation && (
                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                  Approx.
                </span>
              )}
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-amber-500">
              <Star className="h-3.5 w-3.5 fill-current" />
              {listing.rating > 0 ? listing.rating.toFixed(1) : 'New'}
            </span>
          </div>

          <Link href={`/listings/${listing._id}`} className="mt-1.5 block">
            <h3 className="line-clamp-1 text-base font-extrabold text-[#0B2545] transition-colors group-hover:text-[#0F5257] dark:text-white dark:group-hover:text-[#2DD4BF]">
              {listing.title}
            </h3>
          </Link>

          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {listing.furnishing} · {listing.genderAllowed === 'Any' ? 'All Genders' : `${listing.genderAllowed} Only`}
            {listing.match?.commuteShort ? ` · ${listing.match.commuteShort}` : ''}
          </p>

          {/* Amenity or Sharing chips */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {(listing.amenities && listing.amenities.length > 0
              ? listing.amenities.slice(0, 3)
              : (listing.sharingOptions || []).slice(0, 3)
            ).map((chip) => (
              <span
                key={chip}
                className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300"
              >
                {chip}
              </span>
            ))}
            {(listing.amenities || []).length > 3 && (
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                +{listing.amenities.length - 3}
              </span>
            )}
          </div>

          {/* Source attribution + Academic note for imported listings */}
          {listing.importedFromSource && listing.source?.website && (
            <div className="mt-3 rounded-lg bg-[#F4F9F9] px-2.5 py-2 text-[11px] dark:bg-[#07141A]">
              <div className="flex items-center justify-between gap-2">
                {listing.source.url ? (
                  <a
                    href={listing.source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-bold text-[#0F5257] hover:underline dark:text-[#2DD4BF]"
                  >
                    Source: {listing.source.website}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ) : (
                  <span className="font-bold text-[#0F5257] dark:text-[#2DD4BF]">
                    Source: {listing.source.website}
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
                Data collected from public listings for academic purposes
              </p>
            </div>
          )}
        </div>

        {/* Footer price + CTA */}
        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
          <div>
            <span className="text-lg font-extrabold text-[#0B2545] dark:text-white">
              {listing.rentRangeText ? listing.rentRangeText : formatINR(listing.rent)}
            </span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">/month</span>
            <span className="ml-1.5 rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
              ₹0 Brokerage
            </span>
          </div>
          <Link
            href={`/listings/${listing._id}`}
            className="rounded-xl bg-[#0F5257]/10 px-3.5 py-1.5 text-xs font-bold text-[#0F5257] transition hover:bg-[#0F5257] hover:text-white dark:bg-[#14B8A6]/15 dark:text-[#2DD4BF] dark:hover:bg-[#14B8A6] dark:hover:text-[#07141A]"
          >
            View Details
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
