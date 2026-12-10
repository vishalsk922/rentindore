'use client';

import Link from 'next/link';
import { BadgeCheck, Check, GitCompare, Minus, Trash2, X } from 'lucide-react';
import { useCompare } from '@/components/providers/CompareProvider';
import { AMENITIES_LIST, formatINR } from '@/lib/constants';
import ImageWithFallback from '@/components/listings/ImageWithFallback';
import EmptyState from '@/components/common/EmptyState';

export default function ComparePage() {
  const { compareList, removeCompare, clearCompare } = useCompare();

  if (compareList.length === 0) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
        <EmptyState
          title="No listings selected to compare"
          description="Click the compare icon on up to 3 listings while browsing to evaluate rent, deposit, amenities, and smart match side by side."
          actionLabel="Browse Rentals"
          actionHref="/listings"
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#14B8A6]">
            <GitCompare className="h-4 w-4" />
            Side-by-Side Comparison
          </span>
          <h1 className="mt-1 text-2xl font-extrabold text-[#0B2545] dark:text-white sm:text-3xl">
            Compare Properties ({compareList.length}/3)
          </h1>
        </div>
        <div className="flex gap-2">
          <Link
            href="/listings"
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-[#0B2545] dark:border-slate-700 dark:bg-[#0D2029] dark:text-white"
          >
            + Add More
          </Link>
          <button
            type="button"
            onClick={clearCompare}
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 px-4 py-2 text-xs font-bold text-rose-600 dark:bg-rose-950/40 dark:text-rose-400"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear All
          </button>
        </div>
      </div>

      <div className="mt-8 overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-card dark:border-slate-800 dark:bg-[#0D2029]">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-800">
              <th className="w-48 p-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                Feature
              </th>
              {compareList.map((item) => (
                <th key={item._id} className="p-4 align-top">
                  <div className="relative h-36 w-full overflow-hidden rounded-xl">
                    <ImageWithFallback src={item.images?.[0]} alt={item.title} />
                    <button
                      type="button"
                      onClick={() => removeCompare(item._id)}
                      aria-label={`Remove ${item.title}`}
                      className="absolute right-2 top-2 rounded-full bg-black/60 p-1 text-white hover:bg-black/80"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <Link
                    href={`/listings/${item._id}`}
                    className="mt-2.5 block text-base font-extrabold text-[#0B2545] hover:text-[#14B8A6] dark:text-white"
                  >
                    {item.title}
                  </Link>
                  <span className="text-xs font-medium text-slate-500">{item.area}, Indore</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            <tr>
              <td className="p-4 font-bold text-slate-600 dark:text-slate-300">Monthly Rent</td>
              {compareList.map((item) => (
                <td key={item._id} className="p-4 text-lg font-extrabold text-[#0F5257] dark:text-[#2DD4BF]">
                  {formatINR(item.rent)}/mo
                </td>
              ))}
            </tr>
            <tr>
              <td className="p-4 font-bold text-slate-600 dark:text-slate-300">Deposit</td>
              {compareList.map((item) => (
                <td key={item._id} className="p-4 font-semibold">
                  {formatINR(item.deposit)}
                </td>
              ))}
            </tr>
            <tr>
              <td className="p-4 font-bold text-slate-600 dark:text-slate-300">Maintenance</td>
              {compareList.map((item) => (
                <td key={item._id} className="p-4 font-semibold">
                  {item.maintenance ? formatINR(item.maintenance) : 'Included'}
                </td>
              ))}
            </tr>
            <tr>
              <td className="p-4 font-bold text-slate-600 dark:text-slate-300">1st Month Total</td>
              {compareList.map((item) => (
                <td key={item._id} className="p-4 font-extrabold text-[#0B2545] dark:text-white">
                  {formatINR(
                    Number(item.rent || 0) +
                      Number(item.deposit || 0) +
                      Number(item.maintenance || 0)
                  )}
                </td>
              ))}
            </tr>
            <tr>
              <td className="p-4 font-bold text-slate-600 dark:text-slate-300">Brokerage</td>
              {compareList.map((item) => (
                <td key={item._id} className="p-4 font-extrabold text-emerald-600">
                  ₹{item.brokerage || 0}
                </td>
              ))}
            </tr>
            <tr>
              <td className="p-4 font-bold text-slate-600 dark:text-slate-300">Type &amp; BHK</td>
              {compareList.map((item) => (
                <td key={item._id} className="p-4">
                  {item.propertyType} · {item.bhk}
                </td>
              ))}
            </tr>
            <tr>
              <td className="p-4 font-bold text-slate-600 dark:text-slate-300">Furnishing</td>
              {compareList.map((item) => (
                <td key={item._id} className="p-4">
                  {item.furnishing}
                </td>
              ))}
            </tr>
            <tr>
              <td className="p-4 font-bold text-slate-600 dark:text-slate-300">Gender Policy</td>
              {compareList.map((item) => (
                <td key={item._id} className="p-4">
                  {item.genderAllowed === 'Any' ? 'All Genders' : `${item.genderAllowed} Only`}
                </td>
              ))}
            </tr>
            <tr>
              <td className="p-4 font-bold text-slate-600 dark:text-slate-300">Verified</td>
              {compareList.map((item) => (
                <td key={item._id} className="p-4">
                  {item.verified ? (
                    <span className="inline-flex items-center gap-1 font-bold text-emerald-600">
                      <BadgeCheck className="h-4 w-4" /> Verified
                    </span>
                  ) : (
                    <span className="text-slate-400">Pending</span>
                  )}
                </td>
              ))}
            </tr>
            {AMENITIES_LIST.map((amenity) => (
              <tr key={amenity}>
                <td className="p-4 font-medium text-slate-600 dark:text-slate-300">{amenity}</td>
                {compareList.map((item) => {
                  const has = (item.amenities || []).includes(amenity);
                  return (
                    <td key={item._id} className="p-4">
                      {has ? (
                        <Check className="h-4 w-4 text-[#14B8A6]" />
                      ) : (
                        <Minus className="h-4 w-4 text-slate-300 dark:text-slate-700" />
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
