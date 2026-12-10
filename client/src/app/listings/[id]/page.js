'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  BadgeCheck,
  Bath,
  Calendar,
  Car,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Dumbbell,
  ExternalLink,
  Eye,
  GitCompare,
  Heart,
  Info,
  MapPin,
  MessageCircle,
  Phone,
  Shield,
  Sparkles,
  Star,
  Utensils,
  Video,
  WashingMachine,
  Wifi,
  Wind,
  X,
  Zap,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '@/lib/api';
import { formatINR } from '@/lib/constants';
import { useAuth } from '@/components/providers/AuthProvider';
import { useCompare } from '@/components/providers/CompareProvider';
import ImageWithFallback from '@/components/listings/ImageWithFallback';
import MatchBreakdown from '@/components/match/MatchBreakdown';
import ListingCard from '@/components/listings/ListingCard';
import SkeletonCard from '@/components/common/SkeletonCard';

const ListingMap = dynamic(() => import('@/components/listings/ListingMap'), {
  ssr: false,
  loading: () => (
    <div className="flex h-[320px] items-center justify-center rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0D2029]">
      <span className="text-sm text-slate-500">Loading map...</span>
    </div>
  ),
});

const AMENITY_ICONS = {
  WiFi: Wifi,
  Meals: Utensils,
  AC: Wind,
  Parking: Car,
  Laundry: WashingMachine,
  'Power Backup': Zap,
  CCTV: Video,
  Gym: Dumbbell,
  'Attached Bathroom': Bath,
  'Water Purifier': Droplets,
};

export default function ListingDetailPage() {
  const { id } = useParams();
  const { user, toggleFavorite, isFavorite } = useAuth();
  const { toggleCompare, isInCompare } = useCompare();

  const [listing, setListing] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [similar, setSimilar] = useState([]);
  const [match, setMatch] = useState(null);
  const [sgsitsDistanceKm, setSgsitsDistanceKm] = useState(null);
  const [sgsitsCommuteText, setSgsitsCommuteText] = useState('');
  const [loading, setLoading] = useState(true);

  const [activeImage, setActiveImage] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  // Visit request state
  const [visitDate, setVisitDate] = useState('');
  const [visitMessage, setVisitMessage] = useState('');
  const [visitSubmitting, setVisitSubmitting] = useState(false);

  // Review state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);

    (async () => {
      try {
        const [{ data }, simRes] = await Promise.all([
          api.get(`/listings/${id}`),
          api.get(`/listings/${id}/similar`),
        ]);
        if (!active) return;
        setListing(data.listing);
        setReviews(data.reviews || []);
        setMatch(data.match || null);
        setSgsitsDistanceKm(data.sgsitsDistanceKm ?? null);
        setSgsitsCommuteText(data.sgsitsCommuteText || '');
        setSimilar(simRes.data.listings || []);
      } catch (err) {
        if (active) toast.error(getErrorMessage(err, 'Listing not found'));
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [id, user]);

  const handleVisitSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please log in to request a property visit');
      return;
    }
    if (!visitDate) {
      toast.error('Please pick a preferred visit date');
      return;
    }

    setVisitSubmitting(true);
    try {
      await api.post('/visits', {
        listingId: listing._id,
        preferredDate: visitDate,
        message: visitMessage,
      });
      toast.success('Visit request sent to owner!');
      setVisitDate('');
      setVisitMessage('');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setVisitSubmitting(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please log in to write a review');
      return;
    }
    if (comment.trim().length < 3) {
      toast.error('Please write a brief review comment');
      return;
    }

    setReviewSubmitting(true);
    try {
      const { data } = await api.post('/reviews', {
        listingId: listing._id,
        rating,
        comment: comment.trim(),
      });
      toast.success(data.message);
      setReviews((prev) => {
        const filtered = prev.filter((r) => r._id !== data.review._id);
        return [data.review, ...filtered];
      });
      setListing((prev) =>
        prev ? { ...prev, rating: data.rating, reviewCount: data.reviewCount } : prev
      );
      setComment('');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setReviewSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-80 w-full animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-2xl font-extrabold">Listing not found</h1>
        <Link
          href="/listings"
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#0F5257] px-5 py-2.5 text-sm font-bold text-white"
        >
          Back to Explore
        </Link>
      </div>
    );
  }

  const images = listing.images?.length
    ? listing.images
    : ['/images/rooms/flat/01.webp'];
  const totalFirstMonth =
    Number(listing.rent || 0) +
    Number(listing.deposit || 0) +
    Number(listing.maintenance || 0) +
    Number(listing.brokerage || 0);

  const cleanPhone = (listing.owner?.phone || '919826000000').replace(/[^0-9]/g, '');
  const waNumber = cleanPhone.startsWith('91') ? cleanPhone : `91${cleanPhone}`;
  const waLink = `https://wa.me/${waNumber}?text=${encodeURIComponent(
    `Hi ${listing.owner?.name || ''}, I found your listing "${listing.title}" on RentIndore and would like to know more.`
  )}`;

  const favorited = isFavorite(listing._id);
  const compared = isInCompare(listing._id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Top Breadcrumb + Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/listings"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0F5257] hover:underline dark:text-[#2DD4BF]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Explore
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => toggleCompare(listing)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
              compared
                ? 'border-[#14B8A6] bg-[#14B8A6]/15 text-[#0F5257] dark:text-[#2DD4BF]'
                : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-[#0D2029] dark:text-slate-200'
            }`}
          >
            <GitCompare className="h-4 w-4" />
            {compared ? 'In Compare' : 'Compare'}
          </button>
          <button
            type="button"
            onClick={() => toggleFavorite(listing._id)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
              favorited
                ? 'border-rose-500 bg-rose-500 text-white'
                : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-[#0D2029] dark:text-slate-200'
            }`}
          >
            <Heart className={`h-4 w-4 ${favorited ? 'fill-current' : ''}`} />
            {favorited ? 'Saved' : 'Save'}
          </button>
        </div>
      </div>

      {/* GALLERY */}
      <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-12">
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          className="relative h-72 overflow-hidden rounded-2xl bg-slate-200 md:col-span-8 md:h-[400px]"
        >
          <ImageWithFallback
            src={images[activeImage]}
            alt={listing.title}
            className="h-full w-full object-cover transition hover:scale-[1.02]"
          />
          <span className="absolute bottom-3 left-3 rounded-lg bg-black/60 px-2.5 py-1 text-[11px] font-medium text-white/95 backdrop-blur-sm">
            Representative image
          </span>
          <span className="absolute bottom-3 right-3 rounded-lg bg-black/60 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
            Click to expand ({activeImage + 1}/{images.length})
          </span>
        </button>

        <div className="grid grid-cols-3 gap-3 md:col-span-4 md:grid-cols-1">
          {images.slice(0, 3).map((img, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setActiveImage(idx)}
              className={`h-24 overflow-hidden rounded-xl border-2 transition md:h-[125px] ${
                activeImage === idx
                  ? 'border-[#14B8A6] ring-2 ring-[#14B8A6]/30'
                  : 'border-transparent opacity-80 hover:opacity-100'
              }`}
            >
              <ImageWithFallback src={img} alt={`${listing.title} ${idx + 1}`} />
            </button>
          ))}
        </div>
      </div>

      {/* MAIN GRID */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* LEFT COLUMN: Details, Match, Amenities, Map, Reviews */}
        <div className="space-y-8 lg:col-span-8">
          {/* Title & Meta */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-[#0D2029]">
            <div className="flex flex-wrap items-center gap-2">
              {listing.verified && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#0F5257] px-3 py-1 text-xs font-bold text-white">
                  <BadgeCheck className="h-3.5 w-3.5 text-[#2DD4BF]" />
                  Verified Listing
                </span>
              )}
              <span className="rounded-full bg-[#14B8A6]/15 px-3 py-1 text-xs font-bold text-[#0F5257] dark:text-[#2DD4BF]">
                {listing.propertyType} · {listing.bhk}
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {listing.furnishing}
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {listing.genderAllowed === 'Any' ? 'All Genders' : `${listing.genderAllowed} Only`}
              </span>
            </div>

            <h1 className="mt-4 text-2xl font-extrabold text-[#0B2545] dark:text-white sm:text-3xl">
              {listing.title}
            </h1>

            <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-slate-600 dark:text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-[#14B8A6]" />
                {listing.address}
              </span>
              {sgsitsDistanceKm !== null && (
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#EEF8F8] px-2.5 py-1 text-xs font-bold text-[#0F5257] dark:bg-[#07141A] dark:text-[#2DD4BF]">
                  {sgsitsDistanceKm} km from SGSITS ({sgsitsCommuteText})
                </span>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-5 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1 font-semibold text-amber-500">
                <Star className="h-4 w-4 fill-current" />
                {listing.rating > 0 ? `${listing.rating.toFixed(1)} (${listing.reviewCount} reviews)` : 'No reviews yet'}
              </span>
              <span className="inline-flex items-center gap-1">
                <Eye className="h-4 w-4" />
                {listing.views || 0} views
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                Available from {new Date(listing.availableFrom || Date.now()).toLocaleDateString('en-IN')}
              </span>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {listing.description}
            </p>

            {/* Sharing Options & Availability */}
            {(listing.sharingOptions?.length > 0 || listing.availability) && (
              <div className="mt-5 grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2 dark:border-slate-800">
                {listing.sharingOptions?.length > 0 && (
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Sharing Options
                    </span>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {listing.sharingOptions.map((opt) => (
                        <span
                          key={opt}
                          className="rounded-lg bg-[#EEF8F8] px-2.5 py-1 text-xs font-bold text-[#0F5257] dark:bg-[#07141A] dark:text-[#2DD4BF]"
                        >
                          {opt}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {listing.availability && (
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Availability
                    </span>
                    <p className="mt-1 text-xs font-medium text-slate-700 dark:text-slate-300">
                      {listing.availability}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Source Attribution & Academic Note */}
            {listing.importedFromSource && listing.source?.website && (
              <div className="mt-5 flex flex-col gap-2 rounded-xl border border-[#14B8A6]/30 bg-[#EEF8F8] p-3.5 text-xs dark:border-[#14B8A6]/20 dark:bg-[#07141A] sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-2 text-slate-700 dark:text-slate-300">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0F5257] dark:text-[#2DD4BF]" />
                  <span>Data collected from public listings for academic purposes</span>
                </div>
                {listing.source.url ? (
                  <a
                    href={listing.source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white px-3 py-1.5 font-bold text-[#0F5257] shadow-sm hover:underline dark:bg-[#0D2029] dark:text-[#2DD4BF]"
                  >
                    Source: {listing.source.website}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <span className="font-bold text-[#0F5257] dark:text-[#2DD4BF]">
                    Source: {listing.source.website}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Smart Match Breakdown (if logged in) or Login CTA */}
          {match ? (
            <MatchBreakdown match={match} />
          ) : (
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#14B8A6]/30 bg-[#EEF8F8] p-5 dark:border-[#14B8A6]/20 dark:bg-[#0D2029] sm:flex-row sm:items-center">
              <div>
                <h3 className="flex items-center gap-2 text-base font-extrabold text-[#0B2545] dark:text-white">
                  <Sparkles className="h-5 w-5 text-[#14B8A6]" />
                  Want to see your personalized Match Score?
                </h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  Log in or complete the Smart Match quiz to view your 5-factor compatibility breakdown.
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                <Link
                  href="/login"
                  className="rounded-xl bg-[#0F5257] px-4 py-2 text-xs font-bold text-white"
                >
                  Log In
                </Link>
                <Link
                  href="/match"
                  className="rounded-xl border border-[#0F5257] px-4 py-2 text-xs font-bold text-[#0F5257] dark:border-[#14B8A6] dark:text-[#2DD4BF]"
                >
                  Smart Match Quiz
                </Link>
              </div>
            </div>
          )}

          {/* Amenities */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-[#0D2029]">
            <h2 className="text-lg font-extrabold text-[#0B2545] dark:text-white">
              Included Amenities
            </h2>
            {listing.amenities && listing.amenities.length > 0 ? (
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {listing.amenities.map((amenity) => {
                  const Icon = AMENITY_ICONS[amenity] || CheckCircle2;
                  return (
                    <div
                      key={amenity}
                      className="flex items-center gap-2.5 rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-[#0B2545] dark:border-slate-800 dark:bg-[#07141A] dark:text-slate-200"
                    >
                      <Icon className="h-4 w-4 text-[#14B8A6]" />
                      {amenity}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                Amenity details not provided in public listing extract. Please check the source listing for full details.
              </p>
            )}
          </div>

          {/* Map */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-[#0D2029]">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-extrabold text-[#0B2545] dark:text-white">
                  Location in {listing.area}, Indore
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">{listing.address}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {listing.approximateLocation && (
                  <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                    Approximate locality location
                  </span>
                )}
                {sgsitsDistanceKm !== null && (
                  <span className="rounded-full bg-[#14B8A6]/15 px-3 py-1 text-xs font-bold text-[#0F5257] dark:text-[#2DD4BF]">
                    {sgsitsDistanceKm} km to SGSITS
                  </span>
                )}
              </div>
            </div>
            <ListingMap listings={[listing]} zoom={14} height="320px" />
          </div>

          {/* Reviews */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-[#0D2029]">
            <h2 className="text-lg font-extrabold text-[#0B2545] dark:text-white">
              Tenant Reviews &amp; Ratings ({reviews.length})
            </h2>

            <form onSubmit={handleReviewSubmit} className="mt-4 rounded-xl bg-[#F4F9F9] p-4 dark:bg-[#07141A]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#0B2545] dark:text-white">
                  Leave a Review
                </span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      aria-label={`Rate ${star} stars`}
                      className="p-0.5"
                    >
                      <Star
                        className={`h-5 w-5 ${
                          star <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder={
                    user
                      ? 'Share your visit or stay experience...'
                      : 'Log in to write a review...'
                  }
                  className="flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-[#0B2545] focus:border-[#14B8A6] focus:outline-none dark:border-slate-700 dark:bg-[#0D2029] dark:text-white"
                />
                <button
                  type="submit"
                  disabled={reviewSubmitting}
                  className="rounded-xl bg-[#0F5257] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#0B3E42] disabled:opacity-60 dark:bg-[#14B8A6] dark:text-[#07141A]"
                >
                  {reviewSubmitting ? 'Posting...' : 'Post Review'}
                </button>
              </div>
            </form>

            <div className="mt-5 space-y-4">
              {reviews.length === 0 ? (
                <p className="text-sm text-slate-500">No reviews yet. Be the first to review!</p>
              ) : (
                reviews.map((rev) => (
                  <div
                    key={rev._id}
                    className="border-b border-slate-100 pb-4 last:border-none last:pb-0 dark:border-slate-800"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-[#0B2545] dark:text-white">
                        {rev.user?.name || 'Verified Tenant'}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-600 dark:bg-amber-950/50 dark:text-amber-400">
                        <Star className="h-3 w-3 fill-current" />
                        {rev.rating}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{rev.comment}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* RIGHT SIDEBAR: Transparent Cost Breakdown, Owner Card, Visit Form */}
        <div className="space-y-6 lg:col-span-4">
          {/* Transparent Cost Breakdown */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-[#0D2029]">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Monthly Rent
                </span>
                <div className="text-3xl font-extrabold text-[#0B2545] dark:text-white">
                  {formatINR(listing.rent)}
                  <span className="text-sm font-medium text-slate-500">/mo</span>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                <Shield className="h-3.5 w-3.5" />
                Brokerage: ₹0
              </span>
            </div>

            <div className="mt-5 space-y-2.5 border-t border-slate-100 pt-4 text-sm dark:border-slate-800">
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">Monthly Rent</span>
                <span className="font-bold">{formatINR(listing.rent)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">Refundable Deposit</span>
                <span className="font-bold">{formatINR(listing.deposit)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">Maintenance</span>
                <span className="font-bold">
                  {listing.maintenance > 0 ? formatINR(listing.maintenance) : '₹0 (Included)'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">Electricity</span>
                <span className="font-semibold text-[#0F5257] dark:text-[#2DD4BF]">
                  {listing.electricityIncluded ? 'Included in Rent' : 'Actual Metered'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">Brokerage Fee</span>
                <span className="font-extrabold text-emerald-600 dark:text-emerald-400">₹0</span>
              </div>
              <div className="flex justify-between border-t border-dashed border-slate-200 pt-3 text-base font-extrabold text-[#0B2545] dark:border-slate-700 dark:text-white">
                <span>Total First-Month Cost</span>
                <span className="text-[#0F5257] dark:text-[#2DD4BF]">
                  {formatINR(totalFirstMonth)}
                </span>
              </div>
            </div>
          </div>

          {/* Owner / Source Contact Card */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-[#0D2029]">
            {listing.importedFromSource ? (
              <>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Source Listing Contact
                </h3>
                <div className="mt-3 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#0F5257] text-base font-extrabold text-white">
                    {(listing.source?.website || 'S')[0]}
                  </div>
                  <div>
                    <div className="font-extrabold text-[#0B2545] dark:text-white">
                      {listing.sourceOwnerName || listing.source?.website || 'Public Directory'}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {listing.sourceOwnerPhoneMasked
                        ? `Phone (masked): ${listing.sourceOwnerPhoneMasked}`
                        : 'Contact available on source page'}
                    </div>
                  </div>
                </div>

                <a
                  href={listing.source?.url || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F5257] px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-[#0B3E42] dark:bg-[#14B8A6] dark:text-[#07141A]"
                >
                  Contact via Source: {listing.source?.website || 'Listing Page'}
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>

                <p className="mt-3 text-[11px] text-slate-500 dark:text-slate-400">
                  Data collected from public listings for academic purposes.
                </p>
              </>
            ) : (
              <>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Direct Property Owner
                </h3>
                <div className="mt-3 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#0F5257] text-base font-extrabold text-white">
                    {(listing.owner?.name || 'O')[0]}
                  </div>
                  <div>
                    <div className="font-extrabold text-[#0B2545] dark:text-white">
                      {listing.owner?.name || 'Verified Owner'}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {listing.owner?.phone || '+91 98260 00000'}
                    </div>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  <a
                    href={`tel:${listing.owner?.phone || '+919826000000'}`}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#0F5257] px-3 py-2.5 text-xs font-bold text-[#0F5257] transition hover:bg-[#0F5257]/10 dark:border-[#14B8A6] dark:text-[#2DD4BF]"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    Call Owner
                  </a>
                  <a
                    href={waLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-700"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    WhatsApp
                  </a>
                </div>
              </>
            )}
          </div>

          {/* Request a Visit Form */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-[#0D2029]">
            <h3 className="text-base font-extrabold text-[#0B2545] dark:text-white">
              Schedule a Property Visit
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Pick a convenient date and send a direct visit request to the owner.
            </p>
            <form onSubmit={handleVisitSubmit} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  Preferred Date
                </label>
                <input
                  type="date"
                  required
                  min={new Date().toISOString().split('T')[0]}
                  value={visitDate}
                  onChange={(e) => setVisitDate(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-[#0B2545] focus:border-[#14B8A6] focus:outline-none dark:border-slate-700 dark:bg-[#07141A] dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  Note for Owner (optional)
                </label>
                <textarea
                  rows={3}
                  value={visitMessage}
                  onChange={(e) => setVisitMessage(e.target.value)}
                  placeholder="Hi, I am a student at SGSITS and would like to visit around 5 PM..."
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-[#0B2545] focus:border-[#14B8A6] focus:outline-none dark:border-slate-700 dark:bg-[#07141A] dark:text-white"
                />
              </div>
              <button
                type="submit"
                disabled={visitSubmitting}
                className="w-full rounded-xl bg-[#0F5257] px-4 py-2.5 text-sm font-extrabold text-white transition hover:bg-[#0B3E42] disabled:opacity-60 dark:bg-[#14B8A6] dark:text-[#07141A]"
              >
                {visitSubmitting ? 'Sending Request...' : 'Request a Visit'}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Similar Listings */}
      {similar.length > 0 && (
        <section className="mt-14">
          <h2 className="text-xl font-extrabold text-[#0B2545] dark:text-white sm:text-2xl">
            Similar Homes Nearby
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {similar.map((item, idx) => (
              <ListingCard key={item._id} listing={item} index={idx} />
            ))}
          </div>
        </section>
      )}

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4">
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close gallery"
            className="absolute right-4 top-4 rounded-full bg-white/15 p-2 text-white hover:bg-white/25"
          >
            <X className="h-6 w-6" />
          </button>
          <button
            type="button"
            onClick={() => setActiveImage((i) => (i - 1 + images.length) % images.length)}
            aria-label="Previous image"
            className="mr-3 rounded-full bg-white/15 p-2 text-white hover:bg-white/25"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <div className="relative max-h-[82vh] max-w-4xl overflow-hidden rounded-2xl">
            <ImageWithFallback
              src={images[activeImage]}
              alt={listing.title}
              className="max-h-[82vh] w-auto object-contain"
            />
            <span className="absolute bottom-3 left-3 rounded-lg bg-black/65 px-2.5 py-1 text-[11px] font-medium text-white/95">
              Representative image
            </span>
          </div>
          <button
            type="button"
            onClick={() => setActiveImage((i) => (i + 1) % images.length)}
            aria-label="Next image"
            className="ml-3 rounded-full bg-white/15 p-2 text-white hover:bg-white/25"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>
      )}
    </div>
  );
}
