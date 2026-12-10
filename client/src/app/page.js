'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  MapPin,
  Quote,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Users,
} from 'lucide-react';
import api from '@/lib/api';
import { INDORE_AREAS, POPULAR_LOCALITIES, PROPERTY_TYPES } from '@/lib/constants';
import ListingCard from '@/components/listings/ListingCard';
import SkeletonCard from '@/components/common/SkeletonCard';
import AnimatedCounter from '@/components/common/AnimatedCounter';
import AffordabilityCalculator from '@/components/common/AffordabilityCalculator';
import ImageWithFallback from '@/components/listings/ImageWithFallback';

const TESTIMONIALS = [
  {
    name: 'Rohan Kulkarni',
    role: 'B.Tech IT, SGSITS Indore',
    quote:
      'Found a verified zero-brokerage PG on Park Road just 5 minutes from campus. The Smart Match breakdown showed exact walk time and real monthly cost!',
  },
  {
    name: 'Ananya Sharma',
    role: 'Software Engineer, Vijay Nagar',
    quote:
      'Moved to Indore for my first job and compared 3 flats near Scheme 54 side by side. Booked a visit directly with the owner in two clicks.',
  },
  {
    name: 'Vikram Patidar',
    role: 'Verified Property Owner, Palasia',
    quote:
      'Listing my 2BHK took less than 3 minutes with the map pin selector, and genuine students reached out directly without broker commissions.',
  },
];

const TEAM_MEMBERS = [
  { initials: 'VM', name: 'Vishal Kumar Mohaniya', role: 'B.Tech IT, SGSITS Indore' },
  { initials: 'SM', name: 'Sandeep More', role: 'B.Tech IT, SGSITS Indore' },
  { initials: 'SC', name: 'Sujeet Choukikar', role: 'B.Tech IT, SGSITS Indore' },
];

export default function HomePage() {
  const router = useRouter();
  const [area, setArea] = useState('');
  const [propertyType, setPropertyType] = useState('');
  const [maxRent, setMaxRent] = useState('15000');
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data } = await api.get('/listings?verified=true&limit=6&sort=rating');
        if (active) setFeatured(data.listings || []);
      } catch {
        // Fallback silently on home hero fetch
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (area) params.set('area', area);
    if (propertyType) params.set('propertyType', propertyType);
    if (maxRent) params.set('maxRent', maxRent);
    router.push(`/listings?${params.toString()}`);
  };

  return (
    <div className="overflow-x-hidden">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0B2545] via-[#0F5257] to-[#0B3E42] py-16 text-white sm:py-24">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[#14B8A6]/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-[#2DD4BF]/15 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mx-auto max-w-3xl text-center"
          >
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#2DD4BF] ring-1 ring-white/20 backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5" />
              Find. Match. Rent. in Indore · ₹0 Brokerage
            </span>
            <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              Your Perfect Home in Indore,{' '}
              <span className="bg-gradient-to-r from-[#2DD4BF] to-teal-200 bg-clip-text text-transparent">
                Just a Click Away!
              </span>
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-sm text-teal-50/90 sm:text-base">
              A Smarter Way to Find Home — discover verified PGs, flats, rooms, and hostels near
              SGSITS, Vijay Nagar, Palasia, and Bhawarkuan with transparent costs and personalized
              Smart Match scores.
            </p>
          </motion.div>

          {/* HERO SEARCH BAR */}
          <motion.form
            onSubmit={handleSearch}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.12 }}
            className="mx-auto mt-10 max-w-4xl rounded-2xl bg-white p-3 shadow-2xl dark:bg-[#0D2029] sm:p-4"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
              <div className="flex flex-col text-left">
                <label htmlFor="hero-area" className="px-2 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Locality
                </label>
                <select
                  id="hero-area"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="mt-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-[#0B2545] focus:border-[#14B8A6] focus:outline-none dark:border-slate-700 dark:bg-[#07141A] dark:text-white"
                >
                  <option value="">All Indore Areas</option>
                  {INDORE_AREAS.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col text-left">
                <label htmlFor="hero-type" className="px-2 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Property Type
                </label>
                <select
                  id="hero-type"
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                  className="mt-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-[#0B2545] focus:border-[#14B8A6] focus:outline-none dark:border-slate-700 dark:bg-[#07141A] dark:text-white"
                >
                  <option value="">Any Type</option>
                  {PROPERTY_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col text-left">
                <label htmlFor="hero-budget" className="px-2 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Max Monthly Rent
                </label>
                <select
                  id="hero-budget"
                  value={maxRent}
                  onChange={(e) => setMaxRent(e.target.value)}
                  className="mt-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-[#0B2545] focus:border-[#14B8A6] focus:outline-none dark:border-slate-700 dark:bg-[#07141A] dark:text-white"
                >
                  <option value="6000">Up to ₹6,000</option>
                  <option value="9000">Up to ₹9,000</option>
                  <option value="12000">Up to ₹12,000</option>
                  <option value="15000">Up to ₹15,000</option>
                  <option value="25000">Up to ₹25,000</option>
                </select>
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className="inline-flex h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F5257] to-[#14B8A6] px-5 text-sm font-extrabold text-white shadow-md transition hover:opacity-95"
                >
                  <Search className="h-4 w-4" />
                  Search Homes
                </button>
              </div>
            </div>
          </motion.form>

          {/* QUICK ACTION CHIPS */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-xs">
            <Link
              href="/match"
              className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-4 py-2 font-bold text-white backdrop-blur-sm transition hover:bg-white/25"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#2DD4BF]" />
              Take 60-Sec Smart Match Quiz
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/listings?area=Park%20Road"
              className="rounded-full bg-white/10 px-3.5 py-2 font-semibold text-teal-100 transition hover:bg-white/20"
            >
              Near SGSITS (Park Road)
            </Link>
            <Link
              href="/listings?area=Vijay%20Nagar"
              className="rounded-full bg-white/10 px-3.5 py-2 font-semibold text-teal-100 transition hover:bg-white/20"
            >
              Vijay Nagar IT Hubs
            </Link>
          </div>
        </div>
      </section>

      {/* ANIMATED STATS STRIP */}
      <section className="relative z-10 mx-auto -mt-8 max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-[#0D2029] md:grid-cols-4">
          {[
            { label: 'Indore Listings', value: 50, suffix: '+', icon: Building2 },
            { label: 'Indore Localities', value: 16, suffix: '', icon: MapPin },
            { label: 'Brokerage Fee', value: 0, prefix: '₹', icon: ShieldCheck },
            { label: 'Match Factors', value: 5, suffix: ' Weighted', icon: Sparkles },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="flex items-center gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0F5257]/10 text-[#0F5257] dark:bg-[#14B8A6]/15 dark:text-[#2DD4BF]">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-xl font-extrabold text-[#0B2545] dark:text-white sm:text-2xl">
                    <AnimatedCounter
                      target={stat.value}
                      prefix={stat.prefix || ''}
                      suffix={stat.suffix || ''}
                    />
                  </div>
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {stat.label}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* HOW SMART MATCH WORKS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#14B8A6]/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#0F5257] dark:text-[#2DD4BF]">
            Weighted Multi-Factor Engine
          </span>
          <h2 className="mt-3 text-2xl font-extrabold text-[#0B2545] dark:text-white sm:text-3xl">
            How RentIndore Smart Match Works
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
            No guesswork. Every listing gets a transparent 0–100% compatibility score based on real
            monthly cost, commute distance, amenities, property type, and policy fit.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            {
              step: '01',
              title: 'Set Your College or Workplace',
              desc: 'Pick SGSITS, Vijay Nagar IT hubs, Rajwada, Palasia, or pin any exact location on the Indore map along with your budget.',
              icon: MapPin,
            },
            {
              step: '02',
              title: 'Multi-Factor Scoring (0–100%)',
              desc: 'Our engine evaluates Budget Fit (30%), Haversine Distance (25%), Amenities (20%), Type & Furnishing (15%), and Locality/Gender (10%).',
              icon: SlidersHorizontal,
            },
            {
              step: '03',
              title: 'Compare & Visit Zero-Brokerage',
              desc: 'Inspect full score breakdowns, compare up to 3 homes side by side, and request a visit or WhatsApp the verified owner directly.',
              icon: BadgeCheck,
            },
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="relative rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-[#0D2029]"
              >
                <span className="text-4xl font-extrabold text-[#14B8A6]/25">{item.step}</span>
                <div className="mt-2 flex h-11 w-11 items-center justify-center rounded-xl bg-[#0F5257] text-white dark:bg-[#14B8A6] dark:text-[#07141A]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-extrabold text-[#0B2545] dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {item.desc}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* FEATURED VERIFIED LISTINGS */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#14B8A6]">
              Handpicked &amp; Verified
            </span>
            <h2 className="mt-1 text-2xl font-extrabold text-[#0B2545] dark:text-white sm:text-3xl">
              Featured Verified Listings in Indore
            </h2>
          </div>
          <Link
            href="/listings?verified=true"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0F5257] hover:underline dark:text-[#2DD4BF]"
          >
            View all verified homes
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
            : featured.map((listing, idx) => (
                <ListingCard key={listing._id} listing={listing} index={idx} />
              ))}
        </div>
      </section>

      {/* POPULAR INDORE LOCALITIES + AFFORDABILITY CALCULATOR */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="text-xs font-bold uppercase tracking-wider text-[#14B8A6]">
              Explore By Locality
            </span>
            <h2 className="mt-1 text-2xl font-extrabold text-[#0B2545] dark:text-white sm:text-3xl">
              Popular Indore Neighborhoods
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {POPULAR_LOCALITIES.map((loc) => (
                <Link
                  key={loc.area}
                  href={`/listings?area=${encodeURIComponent(loc.area)}`}
                  className="group relative flex items-center gap-4 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-card transition hover:-translate-y-0.5 hover:border-[#14B8A6] dark:border-slate-800 dark:bg-[#0D2029]"
                >
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl">
                    <ImageWithFallback
                      src={loc.image}
                      alt={loc.area}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="inline-block rounded-md bg-[#14B8A6]/15 px-2 py-0.5 text-[10px] font-bold text-[#0F5257] dark:text-[#2DD4BF]">
                      {loc.tag}
                    </span>
                    <h3 className="mt-1 truncate text-base font-extrabold text-[#0B2545] dark:text-white">
                      {loc.area}
                    </h3>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                      {loc.subtitle}
                    </p>
                    <p className="mt-1 text-xs font-bold text-[#0F5257] dark:text-[#2DD4BF]">
                      {loc.avgRent}/mo
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-center lg:col-span-5">
            <AffordabilityCalculator />
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="bg-white/80 py-14 dark:bg-[#061015]/70">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#14B8A6]">
              <Users className="h-3.5 w-3.5" />
              Community Stories
            </span>
            <h2 className="mt-2 text-2xl font-extrabold text-[#0B2545] dark:text-white sm:text-3xl">
              Trusted by Indore Students &amp; Professionals
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.name}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-[#0D2029]"
              >
                <div>
                  <Quote className="h-7 w-7 text-[#14B8A6]/40" />
                  <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>
                <div className="mt-5 border-t border-slate-100 pt-3 dark:border-slate-800">
                  <div className="text-sm font-extrabold text-[#0B2545] dark:text-white">
                    {t.name}
                  </div>
                  <div className="text-xs font-medium text-[#0F5257] dark:text-[#2DD4BF]">
                    {t.role}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0B2545] via-[#0F5257] to-[#14B8A6] p-8 text-white shadow-2xl sm:p-12">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-xl">
              <h2 className="text-2xl font-extrabold sm:text-3xl">
                Ready to Find Your Smart Match in Indore?
              </h2>
              <p className="mt-2 text-sm text-teal-50/90">
                Answer 4 quick questions about your budget, college/office, and preferred amenities
                — get ranked results in under a second.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/match"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-extrabold text-[#0F5257] shadow-md transition hover:bg-teal-50"
              >
                <Sparkles className="h-4 w-4" />
                Launch Smart Match
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-[#0B2545]/50 px-5 py-3 text-sm font-bold text-white ring-1 ring-white/30 transition hover:bg-[#0B2545]/75"
              >
                List a Property Free
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* OUR TEAM */}
      <section className="mx-auto max-w-5xl px-4 pb-16 pt-2 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
        >
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-[#14B8A6]">
              Our Team
            </span>
            <h2 className="mt-1 text-xl font-extrabold text-[#0B2545] dark:text-white sm:text-2xl">
              Built at SGSITS Indore
            </h2>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {TEAM_MEMBERS.map((member, idx) => (
              <motion.div
                key={member.name}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: idx * 0.08 }}
                className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card dark:border-slate-800 dark:bg-[#0D2029]"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0F5257] to-[#14B8A6] text-sm font-extrabold text-white">
                  {member.initials}
                </div>
                <div className="min-w-0">
                  <div className="truncate text-sm font-extrabold text-[#0B2545] dark:text-white">
                    {member.name}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {member.role}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>
    </div>
  );
}
