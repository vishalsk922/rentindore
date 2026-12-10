'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Calculator, ArrowRight, Wallet } from 'lucide-react';
import { formatINR } from '@/lib/constants';

export default function AffordabilityCalculator() {
  const [income, setIncome] = useState(35000);
  const suggestedMaxRent = Math.round(income * 0.3);
  const utilitiesReserve = Math.round(income * 0.08);
  const savingsBuffer = Math.round(income * 0.25);

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-[#0D2029]">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0F5257]/10 text-[#0F5257] dark:bg-[#14B8A6]/15 dark:text-[#2DD4BF]">
          <Calculator className="h-5 w-5" />
        </div>
        <div>
          <h3 className="text-lg font-extrabold text-[#0B2545] dark:text-white">
            Rent Affordability Calculator
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Follows the 30% housing rule for stress-free student &amp; job budgets
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-4">
        <div>
          <div className="flex items-center justify-between text-sm">
            <label htmlFor="income-slider" className="font-semibold text-slate-700 dark:text-slate-200">
              Monthly Income / Allowance
            </label>
            <span className="font-extrabold text-[#0F5257] dark:text-[#2DD4BF]">
              {formatINR(income)}
            </span>
          </div>
          <input
            id="income-slider"
            type="range"
            min={8000}
            max={150000}
            step={1000}
            value={income}
            onChange={(e) => setIncome(Number(e.target.value))}
            className="mt-2 h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-[#0F5257] dark:bg-slate-700 dark:accent-[#14B8A6]"
          />
          <div className="mt-1 flex justify-between text-[11px] text-slate-400">
            <span>₹8,000</span>
            <span>₹75,000</span>
            <span>₹1,50,000</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-[#EEF8F8] p-3.5 dark:bg-[#07141A]">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <Wallet className="h-3.5 w-3.5 text-[#14B8A6]" />
              Max Rent (30%)
            </div>
            <div className="mt-1 text-xl font-extrabold text-[#0F5257] dark:text-[#2DD4BF]">
              {formatINR(suggestedMaxRent)}
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5 dark:bg-[#07141A]">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Utilities &amp; WiFi (~8%)
            </div>
            <div className="mt-1 text-lg font-bold text-[#0B2545] dark:text-white">
              {formatINR(utilitiesReserve)}
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5 dark:bg-[#07141A]">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Target Savings (25%)
            </div>
            <div className="mt-1 text-lg font-bold text-emerald-600 dark:text-emerald-400">
              {formatINR(savingsBuffer)}
            </div>
          </div>
        </div>

        <Link
          href={`/listings?maxRent=${suggestedMaxRent}`}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F5257] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0B3E42] dark:bg-[#14B8A6] dark:text-[#07141A] dark:hover:bg-[#2DD4BF]"
        >
          Find Indore Homes Under {formatINR(suggestedMaxRent)}/mo
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
