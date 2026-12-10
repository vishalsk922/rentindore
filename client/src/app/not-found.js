import Link from 'next/link';
import { Compass, Home } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-4 text-center">
      <div className="rounded-3xl bg-gradient-to-br from-[#0F5257] to-[#14B8A6] px-6 py-3 text-4xl font-extrabold text-white shadow-soft">
        404
      </div>
      <h1 className="mt-6 text-3xl font-extrabold text-[#0B2545] dark:text-white">
        Looks like this address doesn&apos;t exist in Indore
      </h1>
      <p className="mt-2 max-w-md text-sm text-slate-600 dark:text-slate-400">
        The page or listing you&apos;re looking for might have been rented out or moved. Let&apos;s
        get you back on track.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl bg-[#0F5257] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#0B3E42] dark:bg-[#14B8A6] dark:text-[#07141A]"
        >
          <Home className="h-4 w-4" />
          Back to Home
        </Link>
        <Link
          href="/listings"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-[#0B2545] transition hover:border-[#14B8A6] dark:border-slate-700 dark:bg-[#0D2029] dark:text-white"
        >
          <Compass className="h-4 w-4" />
          Explore Listings
        </Link>
      </div>
    </div>
  );
}
