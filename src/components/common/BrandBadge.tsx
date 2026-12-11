import React from 'react';

export const BrandBadge: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div
    className={`inline-flex flex-wrap items-center gap-3 rounded-full border border-white/20 bg-[#171717]/75 backdrop-blur-md px-4 py-2 bc-tech text-[#F5F5F5] ${className}`}
  >
    <span className="text-[#39C95A] font-semibold">WEFO 2026</span>
    <span className="text-white/30">·</span>
    <span>CHALLENGE 02</span>
    <span className="text-white/30">·</span>
    <span className="font-semibold">CODE GAVA</span>
  </div>
);
