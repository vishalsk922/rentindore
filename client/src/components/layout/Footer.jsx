import Link from 'next/link';
import { MapPin, ShieldCheck, Sparkles } from 'lucide-react';
import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200/80 bg-white dark:border-slate-800 dark:bg-[#061015]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="space-y-3 md:col-span-2">
            <Logo />
            <p className="max-w-md text-sm text-slate-600 dark:text-slate-400">
              RentIndore is a Smart Rental Discovery &amp; Matching Platform built for students and
              working professionals across Indore — zero brokerage, transparent costs, and
              weighted multi-factor match scoring.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#0F5257]/10 px-3.5 py-1.5 text-xs font-semibold text-[#0F5257] dark:bg-[#14B8A6]/15 dark:text-[#2DD4BF]">
              <ShieldCheck className="h-4 w-4" />
              Project by Dept. of IT, SGSITS Indore
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#0B2545] dark:text-white">
              Platform
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link href="/listings" className="hover:text-[#14B8A6] transition">
                  Explore Rentals
                </Link>
              </li>
              <li>
                <Link href="/match" className="inline-flex items-center gap-1 hover:text-[#14B8A6] transition">
                  <Sparkles className="h-3.5 w-3.5 text-[#14B8A6]" />
                  Smart Match Quiz
                </Link>
              </li>
              <li>
                <Link href="/compare" className="hover:text-[#14B8A6] transition">
                  Compare Properties
                </Link>
              </li>
              <li>
                <Link href="/favorites" className="hover:text-[#14B8A6] transition">
                  Saved Wishlist
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#0B2545] dark:text-white">
              Indore Hubs
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              {['Park Road', 'Vijay Nagar', 'Palasia', 'Bhawarkuan', 'Super Corridor'].map((area) => (
                <li key={area}>
                  <Link
                    href={`/listings?area=${encodeURIComponent(area)}`}
                    className="inline-flex items-center gap-1.5 hover:text-[#14B8A6] transition"
                  >
                    <MapPin className="h-3.5 w-3.5 text-[#14B8A6]" />
                    {area}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-6 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} RentIndore — A Smarter Way to Find Home.</p>
          <p className="font-medium text-[#0F5257] dark:text-[#2DD4BF]">
            SGSITS Indore · Department of Information Technology (Major Project)
          </p>
        </div>
        <p className="mt-3 text-center text-[11px] text-slate-400 dark:text-slate-500">
          Designed &amp; developed by Vishal Kumar Mohaniya, Sandeep More &amp; Sujeet Choukikar — Dept. of IT, SGSITS Indore
        </p>
      </div>
    </footer>
  );
}
