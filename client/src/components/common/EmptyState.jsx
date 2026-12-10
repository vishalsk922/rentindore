'use client';

import Link from 'next/link';
import { SearchX } from 'lucide-react';

export default function EmptyState({
  title = 'No listings found',
  description = 'Try adjusting your filters or exploring nearby Indore localities.',
  actionLabel = 'Explore All Rentals',
  actionHref = '/listings',
  onAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/80 px-6 py-14 text-center dark:border-slate-700 dark:bg-[#0D2029]/60">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0F5257]/10 text-[#0F5257] dark:bg-[#14B8A6]/15 dark:text-[#2DD4BF]">
        <SearchX className="h-7 w-7" />
      </div>
      <h3 className="mt-4 text-lg font-bold text-[#0B2545] dark:text-white">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-slate-600 dark:text-slate-400">{description}</p>
      {onAction ? (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 rounded-xl bg-[#0F5257] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0B3E42] dark:bg-[#14B8A6] dark:text-[#07141A]"
        >
          {actionLabel}
        </button>
      ) : actionHref ? (
        <Link
          href={actionHref}
          className="mt-5 rounded-xl bg-[#0F5257] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0B3E42] dark:bg-[#14B8A6] dark:text-[#07141A]"
        >
          {actionLabel}
        </Link>
      ) : null}
    </div>
  );
}
