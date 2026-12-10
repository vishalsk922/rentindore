'use client';

import Link from 'next/link';

export default function Logo({ compact = false }) {
  return (
    <Link href="/" className="inline-flex items-center gap-2.5 group focus:outline-none">
      <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#0F5257] to-[#14B8A6] shadow-md transition-transform duration-200 group-hover:scale-105">
        {/* Location-pin-house SVG icon */}
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-6 w-6 text-white"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M12 2C7.86 2 4.5 5.36 4.5 9.5C4.5 14.95 11.12 21.15 11.4 21.41C11.74 21.72 12.26 21.72 12.6 21.41C12.88 21.15 19.5 14.95 19.5 9.5C19.5 5.36 16.14 2 12 2Z"
            fill="currentColor"
            fillOpacity="0.22"
            stroke="currentColor"
            strokeWidth="1.75"
          />
          <path
            d="M8.5 10.2L12 7.2L15.5 10.2V13.8C15.5 14.13 15.23 14.4 14.9 14.4H9.1C8.77 14.4 8.5 14.13 8.5 13.8V10.2Z"
            fill="currentColor"
          />
        </svg>
      </div>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span className="text-xl font-extrabold tracking-tight text-[#0B2545] dark:text-white">
            Rent<span className="text-[#14B8A6]">Indore</span>
          </span>
          <span className="text-[10px] font-medium tracking-wider uppercase text-slate-500 dark:text-slate-400">
            Find · Match · Rent
          </span>
        </div>
      )}
    </Link>
  );
}
