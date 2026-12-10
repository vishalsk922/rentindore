'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, GitCompare, X } from 'lucide-react';
import { useCompare } from '@/components/providers/CompareProvider';

export default function CompareBar() {
  const pathname = usePathname();
  const { compareList, removeCompare, clearCompare } = useCompare();

  if (pathname === '/compare') return null;

  return (
    <AnimatePresence>
      {compareList.length > 0 && (
        <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 px-4">
          <motion.div
            initial={{ y: 90, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 90, opacity: 0 }}
            className="pointer-events-auto mx-auto w-full max-w-3xl rounded-2xl border border-[#14B8A6]/40 bg-[#0B2545]/95 p-3.5 text-white shadow-2xl backdrop-blur-md"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#14B8A6]/20 px-2.5 py-1 text-xs font-bold text-[#2DD4BF]">
                  <GitCompare className="h-3.5 w-3.5" />
                  Compare ({compareList.length}/3)
                </span>
                {compareList.map((item) => (
                  <div
                    key={item._id}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-2.5 py-1 text-xs font-medium"
                  >
                    <span className="max-w-[120px] truncate">{item.title}</span>
                    <button
                      type="button"
                      onClick={() => removeCompare(item._id)}
                      aria-label={`Remove ${item.title} from compare`}
                      className="rounded-full p-0.5 hover:bg-white/20"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={clearCompare}
                  className="rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-white/10"
                >
                  Clear
                </button>
                <Link
                  href="/compare"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#14B8A6] px-4 py-2 text-xs font-bold text-[#07141A] transition hover:bg-[#2DD4BF]"
                >
                  Compare Now
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
