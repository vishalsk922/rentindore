'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Check,
  ChevronDown,
  ChevronUp,
  MapPin,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '@/lib/api';
import {
  AMENITIES_LIST,
  FURNISHING_OPTIONS,
  GENDER_OPTIONS,
  INDORE_AREAS,
  PROPERTY_TYPES,
  WORKPLACE_PRESETS,
  formatINR,
} from '@/lib/constants';
import { useAuth } from '@/components/providers/AuthProvider';
import MatchScoreRing from '@/components/match/MatchScoreRing';
import MatchBreakdown from '@/components/match/MatchBreakdown';
import ImageWithFallback from '@/components/listings/ImageWithFallback';
import SkeletonCard from '@/components/common/SkeletonCard';

const LocationPickerMap = dynamic(
  () => import('@/components/listings/LocationPickerMap'),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[250px] items-center justify-center rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-[#07141A]">
        <span className="text-xs text-slate-500">Loading interactive Indore map...</span>
      </div>
    ),
  }
);

const STEPS = ['Budget', 'Workplace / College', 'Property & Locality', 'Amenities'];

export default function SmartMatchPage() {
  const { user, refreshUser } = useAuth();
  const [step, setStep] = useState(0);
  const [prefs, setPrefs] = useState({
    budgetMin: 4000,
    budgetMax: 12000,
    workplace: { name: 'SGSITS Indore', lat: 22.7244, lng: 75.8719 },
    propertyType: 'Any',
    furnishing: 'Any',
    gender: 'Any',
    preferredAreas: ['Park Road', 'Geeta Bhawan'],
    amenities: ['WiFi', 'Water Purifier'],
  });

  const [results, setResults] = useState([]);
  const [showResults, setShowResults] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    if (user?.preferences) {
      setPrefs((prev) => ({
        ...prev,
        ...user.preferences,
        workplace: user.preferences.workplace?.lat
          ? user.preferences.workplace
          : prev.workplace,
      }));
    }
  }, [user]);

  const toggleArrayItem = (field, item) => {
    setPrefs((prev) => {
      const list = prev[field] || [];
      const next = list.includes(item)
        ? list.filter((i) => i !== item)
        : [...list, item];
      return { ...prev, [field]: next };
    });
  };

  const runSmartMatch = async () => {
    setSubmitting(true);
    try {
      const { data } = await api.post('/match', prefs);
      setResults(data.listings || []);
      setShowResults(true);
      if (data.listings?.[0]?._id) {
        setExpandedId(data.listings[0]._id);
      }
      if (data.saved) {
        refreshUser();
        toast.success('Preferences saved & Smart Matches ranked!');
      } else {
        toast.success('Smart Matches computed!');
      }
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not compute matches'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#14B8A6]/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#0F5257] dark:text-[#2DD4BF]">
          <Sparkles className="h-3.5 w-3.5" />
          Weighted Multi-Factor Match Engine
        </span>
        <h1 className="mt-3 text-2xl font-extrabold text-[#0B2545] dark:text-white sm:text-4xl">
          Find Your Highest-Scoring Home in Indore
        </h1>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
          Tell us your budget, college or IT hub, and must-haves. We score all 50+ Indore listings
          using Budget (30%), Distance (25%), Amenities (20%), Type/Furnishing (15%), and Locality/Gender (10%).
        </p>
      </div>

      {!showResults ? (
        /* MULTI-STEP QUIZ */
        <div className="mx-auto mt-8 max-w-3xl rounded-2xl border border-slate-200/80 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-[#0D2029] sm:p-8">
          {/* Progress Steps */}
          <div className="mb-8 flex items-center justify-between gap-2">
            {STEPS.map((label, idx) => {
              const active = idx === step;
              const completed = idx < step;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => setStep(idx)}
                  className="flex flex-1 flex-col items-center gap-1.5 text-center"
                >
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-extrabold transition ${
                      completed
                        ? 'bg-[#14B8A6] text-[#07141A]'
                        : active
                        ? 'bg-[#0F5257] text-white ring-4 ring-[#14B8A6]/20'
                        : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                    }`}
                  >
                    {completed ? <Check className="h-4 w-4" /> : idx + 1}
                  </div>
                  <span
                    className={`hidden text-[11px] font-bold sm:block ${
                      active
                        ? 'text-[#0F5257] dark:text-[#2DD4BF]'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {label}
                  </span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.22 }}
            >
              {/* STEP 0: BUDGET */}
              {step === 0 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-extrabold text-[#0B2545] dark:text-white">
                      What is your comfortable monthly rent range?
                    </h2>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      We factor in rent + maintenance + estimated electricity when scoring Budget Fit (30% weight).
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div className="rounded-xl bg-[#F4F9F9] p-4 dark:bg-[#07141A]">
                      <div className="flex justify-between text-xs font-bold">
                        <span>Minimum Budget</span>
                        <span className="text-[#0F5257] dark:text-[#2DD4BF]">
                          {formatINR(prefs.budgetMin)}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={3000}
                        max={20000}
                        step={500}
                        value={prefs.budgetMin}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setPrefs((p) => ({
                            ...p,
                            budgetMin: val,
                            budgetMax: Math.max(val + 1000, p.budgetMax),
                          }));
                        }}
                        className="mt-3 h-2 w-full cursor-pointer accent-[#0F5257]"
                      />
                    </div>

                    <div className="rounded-xl bg-[#F4F9F9] p-4 dark:bg-[#07141A]">
                      <div className="flex justify-between text-xs font-bold">
                        <span>Maximum Budget</span>
                        <span className="text-[#0F5257] dark:text-[#2DD4BF]">
                          {formatINR(prefs.budgetMax)}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={5000}
                        max={30000}
                        step={500}
                        value={prefs.budgetMax}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setPrefs((p) => ({
                            ...p,
                            budgetMax: val,
                            budgetMin: Math.min(p.budgetMin, val - 1000),
                          }));
                        }}
                        className="mt-3 h-2 w-full cursor-pointer accent-[#14B8A6]"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 1: WORKPLACE / COLLEGE */}
              {step === 1 && (
                <div className="space-y-5">
                  <div>
                    <h2 className="text-xl font-extrabold text-[#0B2545] dark:text-white">
                      Where do you study or work in Indore?
                    </h2>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Choose a campus/IT preset or click anywhere on the map to set your custom commute anchor (25% weight).
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {WORKPLACE_PRESETS.map((preset) => {
                      const selected = prefs.workplace?.name === preset.name;
                      return (
                        <button
                          key={preset.name}
                          type="button"
                          onClick={() =>
                            setPrefs((p) => ({
                              ...p,
                              workplace: { name: preset.name, lat: preset.lat, lng: preset.lng },
                            }))
                          }
                          className={`flex items-center justify-between rounded-xl border p-3 text-left transition ${
                            selected
                              ? 'border-[#14B8A6] bg-[#14B8A6]/10 text-[#0F5257] dark:text-[#2DD4BF]'
                              : 'border-slate-200 hover:border-[#14B8A6]/50 dark:border-slate-700'
                          }`}
                        >
                          <div>
                            <div className="text-sm font-extrabold">{preset.name}</div>
                            <div className="text-[11px] opacity-75">{preset.tag}</div>
                          </div>
                          <MapPin className="h-4 w-4 shrink-0 text-[#14B8A6]" />
                        </button>
                      );
                    })}
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between text-xs font-bold">
                      <span>Or click on Indore Map to pin custom location:</span>
                      <span className="text-[#0F5257] dark:text-[#2DD4BF]">
                        {prefs.workplace?.name} ({prefs.workplace?.lat}, {prefs.workplace?.lng})
                      </span>
                    </div>
                    <LocationPickerMap
                      lat={prefs.workplace?.lat || 22.7244}
                      lng={prefs.workplace?.lng || 75.8719}
                      onChange={({ lat, lng }) =>
                        setPrefs((p) => ({
                          ...p,
                          workplace: { name: 'Custom Map Pin', lat, lng },
                        }))
                      }
                    />
                  </div>
                </div>
              )}

              {/* STEP 2: TYPE, FURNISHING, GENDER, AREAS */}
              {step === 2 && (
                <div className="space-y-5">
                  <div>
                    <h2 className="text-xl font-extrabold text-[#0B2545] dark:text-white">
                      Property Type, Policy &amp; Preferred Areas
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                        Property Type
                      </label>
                      <select
                        value={prefs.propertyType}
                        onChange={(e) => setPrefs((p) => ({ ...p, propertyType: e.target.value }))}
                        className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold dark:border-slate-700 dark:bg-[#07141A]"
                      >
                        <option value="Any">Any Type</option>
                        {PROPERTY_TYPES.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                        Furnishing
                      </label>
                      <select
                        value={prefs.furnishing}
                        onChange={(e) => setPrefs((p) => ({ ...p, furnishing: e.target.value }))}
                        className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold dark:border-slate-700 dark:bg-[#07141A]"
                      >
                        <option value="Any">Any Furnishing</option>
                        {FURNISHING_OPTIONS.map((f) => (
                          <option key={f} value={f}>
                            {f}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                        Gender Preference
                      </label>
                      <select
                        value={prefs.gender}
                        onChange={(e) => setPrefs((p) => ({ ...p, gender: e.target.value }))}
                        className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold dark:border-slate-700 dark:bg-[#07141A]"
                      >
                        {GENDER_OPTIONS.map((g) => (
                          <option key={g} value={g}>
                            {g}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                      Preferred Localities (select multiple)
                    </label>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {INDORE_AREAS.map((area) => {
                        const selected = (prefs.preferredAreas || []).includes(area);
                        return (
                          <button
                            key={area}
                            type="button"
                            onClick={() => toggleArrayItem('preferredAreas', area)}
                            className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                              selected
                                ? 'bg-[#0F5257] text-white dark:bg-[#14B8A6] dark:text-[#07141A]'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                            }`}
                          >
                            {area}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 3: AMENITIES */}
              {step === 3 && (
                <div className="space-y-5">
                  <div>
                    <h2 className="text-xl font-extrabold text-[#0B2545] dark:text-white">
                      Select Your Must-Have Amenities
                    </h2>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Amenities overlap accounts for 20% of your final match score.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {AMENITIES_LIST.map((amenity) => {
                      const selected = (prefs.amenities || []).includes(amenity);
                      return (
                        <button
                          key={amenity}
                          type="button"
                          onClick={() => toggleArrayItem('amenities', amenity)}
                          className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-bold transition ${
                            selected
                              ? 'border-[#14B8A6] bg-[#14B8A6]/15 text-[#0F5257] dark:text-[#2DD4BF]'
                              : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-[#07141A] dark:text-slate-300'
                          }`}
                        >
                          <span>{amenity}</span>
                          {selected && <Check className="h-4 w-4 text-[#14B8A6]" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Navigation Footer */}
          <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-5 dark:border-slate-800">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>

            {step < STEPS.length - 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s + 1)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F5257] px-5 py-2.5 text-xs font-extrabold text-white transition hover:bg-[#0B3E42] dark:bg-[#14B8A6] dark:text-[#07141A]"
              >
                Continue
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={submitting}
                onClick={runSmartMatch}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0F5257] to-[#14B8A6] px-6 py-2.5 text-sm font-extrabold text-white shadow-md transition hover:opacity-95 disabled:opacity-60"
              >
                <Sparkles className="h-4 w-4" />
                {submitting ? 'Computing Matches...' : 'Find My Smart Matches'}
              </button>
            )}
          </div>
        </div>
      ) : (
        /* RANKED RESULTS */
        <div className="mt-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#14B8A6]/30 bg-white p-4 shadow-card dark:border-slate-800 dark:bg-[#0D2029]">
            <div className="text-xs sm:text-sm">
              <span className="font-extrabold text-[#0B2545] dark:text-white">
                Ranked {results.length} Indore properties
              </span>{' '}
              <span className="text-slate-500 dark:text-slate-400">
                for {prefs.workplace?.name} · Budget {formatINR(prefs.budgetMin)}–{formatINR(prefs.budgetMax)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowResults(false)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-[#0F5257] hover:bg-slate-50 dark:border-slate-700 dark:text-[#2DD4BF] dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Edit Quiz Preferences
            </button>
          </div>

          {submitting ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <SkeletonCard />
              <SkeletonCard />
            </div>
          ) : (
            <div className="space-y-5">
              {results.slice(0, 15).map((listing, idx) => {
                const isExpanded = expandedId === listing._id;
                return (
                  <motion.div
                    key={listing._id}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(idx * 0.04, 0.25) }}
                    className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-[#0D2029]"
                  >
                    <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                        <Link
                          href={`/listings/${listing._id}`}
                          className="h-32 w-full shrink-0 overflow-hidden rounded-xl sm:w-44"
                        >
                          <ImageWithFallback src={listing.images?.[0]} alt={listing.title} />
                        </Link>

                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-md bg-[#0B2545] px-2 py-0.5 text-[10px] font-extrabold text-white dark:bg-[#14B8A6] dark:text-[#07141A]">
                              #{idx + 1} Match
                            </span>
                            {listing.verified && (
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0F5257] dark:text-[#2DD4BF]">
                                <BadgeCheck className="h-3.5 w-3.5" />
                                Verified
                              </span>
                            )}
                            <span className="text-xs font-semibold text-slate-500">
                              {listing.area} · {listing.propertyType} · {listing.furnishing}
                            </span>
                          </div>

                          <Link
                            href={`/listings/${listing._id}`}
                            className="block text-lg font-extrabold text-[#0B2545] hover:text-[#14B8A6] dark:text-white"
                          >
                            {listing.title}
                          </Link>

                          <div className="text-base font-extrabold text-[#0F5257] dark:text-[#2DD4BF]">
                            {formatINR(listing.rent)}/mo
                            <span className="ml-2 text-xs font-medium text-slate-500">
                              · {listing.match?.commuteText}
                            </span>
                          </div>

                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {(listing.match?.reasons || []).map((r) => (
                              <span
                                key={r}
                                className="rounded-full bg-[#EEF8F8] px-2.5 py-0.5 text-[11px] font-semibold text-[#0F5257] dark:bg-[#07141A] dark:text-[#2DD4BF]"
                              >
                                {r}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-4 md:flex-col md:items-end md:border-none md:pt-0 dark:border-slate-800">
                        <MatchScoreRing score={listing.match?.score || 0} size={74} />
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setExpandedId(isExpanded ? null : listing._id)}
                            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-[#14B8A6] dark:border-slate-700 dark:text-slate-200"
                          >
                            {isExpanded ? 'Hide Math' : 'Score Breakdown'}
                            {isExpanded ? (
                              <ChevronUp className="h-3.5 w-3.5" />
                            ) : (
                              <ChevronDown className="h-3.5 w-3.5" />
                            )}
                          </button>
                          <Link
                            href={`/listings/${listing._id}`}
                            className="rounded-xl bg-[#0F5257] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#0B3E42] dark:bg-[#14B8A6] dark:text-[#07141A]"
                          >
                            View
                          </Link>
                        </div>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="mt-5 border-t border-slate-100 pt-5 dark:border-slate-800">
                        <MatchBreakdown match={listing.match} />
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
