'use client';

import { useState } from 'react';
import { Home } from 'lucide-react';

export default function ImageWithFallback({
  src,
  alt,
  className = 'h-full w-full object-cover',
}) {
  const [errored, setErrored] = useState(false);

  if (!src || errored) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0F5257]/15 via-[#14B8A6]/10 to-[#0B2545]/15 text-[#0F5257] dark:from-[#0F5257]/30 dark:to-[#0B2545]/40 dark:text-[#2DD4BF]">
        <Home className="h-10 w-10 opacity-75" />
        <span className="mt-2 text-xs font-semibold opacity-75">RentIndore Property</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt || 'RentIndore listing'}
      className={className}
      loading="lazy"
      onError={() => setErrored(true)}
    />
  );
}
