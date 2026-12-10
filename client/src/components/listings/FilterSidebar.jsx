'use client';

import { RotateCcw, ShieldCheck } from 'lucide-react';
import {
  AMENITIES_LIST,
  BHK_OPTIONS,
  FURNISHING_OPTIONS,
  GENDER_OPTIONS,
  INDORE_AREAS,
  PROPERTY_TYPES,
  formatINR,
} from '@/lib/constants';

export default function FilterSidebar({ filters, onChange, onReset }) {
  const toggleAmenity = (amenity) => {
    const current = filters.amenities || [];
    const next = current.includes(amenity)
      ? current.filter((a) => a !== amenity)
      : [...current, amenity];
    onChange('amenities', next);
  };

  return (
    <aside className="space-y-5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-[#0D2029]">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
        <h2 className="text-base font-extrabold text-[#0B2545] dark:text-white">Filters</h2>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 text-xs font-bold text-[#0F5257] hover:underline dark:text-[#2DD4BF]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset All
        </button>
      </div>

      {/* Budget Slider */}
      <div>
        <div className="flex items-center justify-between text-xs font-bold">
          <span className="text-slate-600 dark:text-slate-300">Max Monthly Rent</span>
          <span className="text-[#0F5257] dark:text-[#2DD4BF]">
            {formatINR(filters.maxRent || 30000)}
          </span>
        </div>
        <input
          type="range"
          min={4000}
          max={30000}
          step={500}
          value={filters.maxRent || 30000}
          onChange={(e) => onChange('maxRent', Number(e.target.value))}
          className="mt-2 h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-[#0F5257] dark:bg-slate-700 dark:accent-[#14B8A6]"
        />
        <div className="mt-1 flex justify-between text-[11px] text-slate-400">
          <span>₹4k</span>
          <span>₹15k</span>
          <span>₹30k</span>
        </div>
      </div>

      {/* Area */}
      <div>
        <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
          Indore Locality
        </label>
        <select
          value={filters.area || ''}
          onChange={(e) => onChange('area', e.target.value)}
          className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-[#0B2545] focus:border-[#14B8A6] focus:outline-none dark:border-slate-700 dark:bg-[#07141A] dark:text-white"
        >
          <option value="">All Localities</option>
          {INDORE_AREAS.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>
      </div>

      {/* Property Type */}
      <div>
        <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
          Property Type
        </label>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {['', ...PROPERTY_TYPES].map((type) => {
            const active = (filters.propertyType || '') === type;
            return (
              <button
                key={type || 'All'}
                type="button"
                onClick={() => onChange('propertyType', type)}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                  active
                    ? 'bg-[#0F5257] text-white dark:bg-[#14B8A6] dark:text-[#07141A]'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {type || 'All'}
              </button>
            );
          })}
        </div>
      </div>

      {/* BHK / Sharing */}
      <div>
        <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
          BHK / Room Sharing
        </label>
        <select
          value={filters.bhk || ''}
          onChange={(e) => onChange('bhk', e.target.value)}
          className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-[#0B2545] focus:border-[#14B8A6] focus:outline-none dark:border-slate-700 dark:bg-[#07141A] dark:text-white"
        >
          <option value="">Any</option>
          {BHK_OPTIONS.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
      </div>

      {/* Furnishing */}
      <div>
        <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
          Furnishing
        </label>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {['', ...FURNISHING_OPTIONS].map((f) => {
            const active = (filters.furnishing || '') === f;
            return (
              <button
                key={f || 'Any'}
                type="button"
                onClick={() => onChange('furnishing', f)}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                  active
                    ? 'bg-[#0F5257] text-white dark:bg-[#14B8A6] dark:text-[#07141A]'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {f || 'Any'}
              </button>
            );
          })}
        </div>
      </div>

      {/* Gender */}
      <div>
        <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
          Gender Policy
        </label>
        <div className="mt-2 grid grid-cols-3 gap-1.5">
          {GENDER_OPTIONS.map((g) => {
            const val = g === 'Any' ? '' : g;
            const active = (filters.genderAllowed || '') === val;
            return (
              <button
                key={g}
                type="button"
                onClick={() => onChange('genderAllowed', val)}
                className={`rounded-lg py-1.5 text-xs font-bold transition ${
                  active
                    ? 'bg-[#0F5257] text-white dark:bg-[#14B8A6] dark:text-[#07141A]'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {g}
              </button>
            );
          })}
        </div>
      </div>

      {/* Verified Only */}
      <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-slate-700 dark:bg-[#07141A]">
        <span className="inline-flex items-center gap-2 text-xs font-bold text-[#0B2545] dark:text-slate-200">
          <ShieldCheck className="h-4 w-4 text-[#14B8A6]" />
          Verified Properties Only
        </span>
        <input
          type="checkbox"
          checked={Boolean(filters.verified)}
          onChange={(e) => onChange('verified', e.target.checked)}
          className="h-4 w-4 rounded accent-[#0F5257]"
        />
      </label>

      {/* Amenities */}
      <div>
        <span className="block text-xs font-bold text-slate-600 dark:text-slate-300">
          Must-Have Amenities
        </span>
        <div className="mt-2 grid grid-cols-2 gap-1.5">
          {AMENITIES_LIST.map((amenity) => {
            const checked = (filters.amenities || []).includes(amenity);
            return (
              <label
                key={amenity}
                className={`flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                  checked
                    ? 'border-[#14B8A6] bg-[#14B8A6]/10 text-[#0F5257] dark:text-[#2DD4BF]'
                    : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleAmenity(amenity)}
                  className="h-3.5 w-3.5 accent-[#0F5257]"
                />
                <span className="truncate">{amenity}</span>
              </label>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
