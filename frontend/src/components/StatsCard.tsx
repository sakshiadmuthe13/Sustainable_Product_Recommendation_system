import { LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface StatsCardProps {
  title: string;
  value: number | string;
  icon: LucideIcon;
  trend?: string;
  variant?: 'default' | 'safe' | 'moderate' | 'unsafe';
  className?: string;
}

const variantStyles = {
  default: {
    iconBg: 'bg-primary/10',
    iconColor: 'text-primary',
  },
  safe: {
    iconBg: 'bg-eco-safe-bg',
    iconColor: 'text-eco-safe',
  },
  moderate: {
    iconBg: 'bg-eco-moderate-bg',
    iconColor: 'text-eco-moderate',
  },
  unsafe: {
    iconBg: 'bg-eco-unsafe-bg',
    iconColor: 'text-eco-unsafe',
  },
};

export const StatsCard = ({
  title,
  value,
  icon: Icon,
  trend,
  variant = 'default',
  className,
}: StatsCardProps) => {
  const styles = variantStyles[variant];

  return (
    <Card className={cn('shadow-soft hover:shadow-card transition-all duration-300 gradient-card', className)}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-3xl font-bold text-foreground">{value}</p>
            {trend && (
              <p className="text-xs text-muted-foreground">{trend}</p>
            )}
          </div>
          <div className={cn('rounded-xl p-3', styles.iconBg)}>
            <Icon className={cn('w-6 h-6', styles.iconColor)} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
