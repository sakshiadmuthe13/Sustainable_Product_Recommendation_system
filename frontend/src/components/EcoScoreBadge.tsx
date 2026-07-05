import { EcoScore } from '@/types';
import { Leaf, AlertTriangle, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface EcoScoreBadgeProps {
  score: EcoScore;
  value?: number;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

const scoreConfig = {
  safe: {
    label: 'Eco-Friendly',
    icon: Leaf,
    bgClass: 'bg-eco-safe-bg',
    textClass: 'text-eco-safe',
    borderClass: 'border-eco-safe/30',
  },
  moderate: {
    label: 'Moderate',
    icon: AlertTriangle,
    bgClass: 'bg-eco-moderate-bg',
    textClass: 'text-eco-moderate',
    borderClass: 'border-eco-moderate/30',
  },
  unsafe: {
    label: 'Not Eco-Friendly',
    icon: XCircle,
    bgClass: 'bg-eco-unsafe-bg',
    textClass: 'text-eco-unsafe',
    borderClass: 'border-eco-unsafe/30',
  },
};

const sizeConfig = {
  sm: {
    padding: 'px-2 py-1',
    text: 'text-xs',
    icon: 'w-3 h-3',
  },
  md: {
    padding: 'px-3 py-1.5',
    text: 'text-sm',
    icon: 'w-4 h-4',
  },
  lg: {
    padding: 'px-4 py-2',
    text: 'text-base',
    icon: 'w-5 h-5',
  },
};

export const EcoScoreBadge = ({ score, value, size = 'md', showLabel = true }: EcoScoreBadgeProps) => {
  const config = scoreConfig[score];
  const sizeStyles = sizeConfig[size];
  const Icon = config.icon;

  return (
    <div
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border font-medium transition-all duration-200',
        config.bgClass,
        config.textClass,
        config.borderClass,
        sizeStyles.padding,
        sizeStyles.text
      )}
    >
      <Icon className={sizeStyles.icon} />
      {showLabel && <span>{config.label}</span>}
      {value !== undefined && (
        <span className="font-bold ml-1">{value}%</span>
      )}
    </div>
  );
};
