import React from 'react';
import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';

interface RiskBadgeProps {
  category: string;
  size?: 'sm' | 'md';
}

export const RiskBadge: React.FC<RiskBadgeProps> = ({ category, size = 'sm' }) => {
  const normalized = category.trim().toLowerCase();
  const isDanger = normalized.includes('danger') || normalized.includes('high');
  const isModerate = normalized.includes('moderate') || normalized.includes('medium');

  const classes = isDanger
    ? 'bg-rose-50 text-rose-700 border-rose-200'
    : isModerate
      ? 'bg-amber-50 text-amber-800 border-amber-200'
      : 'bg-emerald-50 text-emerald-700 border-emerald-200';

  const Icon = isDanger ? ShieldAlert : isModerate ? AlertTriangle : CheckCircle2;
  const sizeClass = size === 'md' ? 'text-sm px-3 py-1.5' : 'text-xs px-2.5 py-1';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold ${classes} ${sizeClass}`}
    >
      <Icon className={size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5'} />
      {category}
    </span>
  );
};
