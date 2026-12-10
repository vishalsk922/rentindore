'use client';

import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import MatchScoreRing from './MatchScoreRing';

export default function MatchBreakdown({ match, compact = false }) {
  if (!match) return null;

  return (
    <div className="rounded-2xl border border-[#14B8A6]/30 bg-gradient-to-br from-[#EEF8F8] via-white to-[#F4F9F9] p-5 shadow-card dark:border-[#14B8A6]/25 dark:from-[#0B2229] dark:via-[#0D2029] dark:to-[#07141A]">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <MatchScoreRing score={match.score} size={compact ? 68 : 84} />
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#14B8A6]/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-[#0F5257] dark:text-[#2DD4BF]">
              Smart Match Score
            </span>
            <h3 className="mt-1 text-lg font-extrabold text-[#0B2545] dark:text-white">
              {match.score >= 85
                ? 'Excellent Personal Match'
                : match.score >= 65
                ? 'Strong Compatibility'
                : match.cappedByGender
                ? 'Gender Policy Mismatch'
                : 'Moderate Match'}
            </h3>
            {match.commuteText && (
              <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                {match.commuteText} · Est. monthly outflow ₹
                {Number(match.estimatedMonthlyCost || 0).toLocaleString('en-IN')}
              </p>
            )}
          </div>
        </div>
      </div>

      {match.cappedByGender && (
        <div className="mt-3 flex items-center gap-2 rounded-xl bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          Score capped at 20% due to gender restriction mismatch.
        </div>
      )}

      {/* Human-readable reasons */}
      {Array.isArray(match.reasons) && match.reasons.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {match.reasons.map((reason) => (
            <span
              key={reason}
              className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#0F5257] shadow-sm ring-1 ring-slate-200/80 dark:bg-[#07141A] dark:text-[#2DD4BF] dark:ring-slate-700"
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-[#14B8A6]" />
              {reason}
            </span>
          ))}
        </div>
      )}

      {/* Per-factor progress bars */}
      {!compact && Array.isArray(match.breakdown) && (
        <div className="mt-5 space-y-3 border-t border-slate-200/70 pt-4 dark:border-slate-700/70">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Weighted Factor Breakdown (100 Points)
          </p>
          {match.breakdown.map((factor) => (
            <div key={factor.key} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#0B2545] dark:text-slate-200">
                  {factor.label}
                </span>
                <span className="font-bold text-[#0F5257] dark:text-[#2DD4BF]">
                  {factor.score}/{factor.maxScore} pts ({factor.percentage}%)
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200/90 dark:bg-slate-800">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${factor.percentage}%` }}
                  transition={{ duration: 0.65, ease: 'easeOut' }}
                  className={`h-full rounded-full ${
                    factor.percentage >= 75
                      ? 'bg-gradient-to-r from-[#0F5257] to-[#14B8A6]'
                      : factor.percentage >= 45
                      ? 'bg-amber-500'
                      : 'bg-rose-500'
                  }`}
                />
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">{factor.detail}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
