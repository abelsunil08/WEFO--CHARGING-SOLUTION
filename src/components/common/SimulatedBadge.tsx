import React from 'react';

export const SimulatedBadge: React.FC<{ label?: string; compact?: boolean }> = ({
  label = 'SIMULATED ESTIMATE — NOT FIELD MEASUREMENTS',
  compact = false
}) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded border border-[#39C95A]/35 bg-[#39C95A]/10 font-mono uppercase tracking-wider text-[#39C95A] ${
      compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[11px]'
    }`}
  >
    <span className="h-1.5 w-1.5 rounded-full bg-[#39C95A]" />
    {label}
  </span>
);
