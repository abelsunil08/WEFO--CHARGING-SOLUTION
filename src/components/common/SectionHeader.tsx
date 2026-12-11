import React from 'react';
import { SimulatedBadge } from './SimulatedBadge';

interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  showSimulatedBadge?: boolean;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  eyebrow,
  title,
  subtitle,
  showSimulatedBadge = false
}) => (
  <div className="space-y-4">
    <div className="flex flex-wrap items-center gap-3">
      <span className="bc-tech uppercase text-[#39C95A]">{eyebrow}</span>
      {showSimulatedBadge && <SimulatedBadge compact />}
    </div>
    <h1 className="bc-section-title text-[#F5F5F5]">{title}</h1>
    {subtitle && <p className="bc-body max-w-3xl text-[#A0A0A0]">{subtitle}</p>}
  </div>
);
