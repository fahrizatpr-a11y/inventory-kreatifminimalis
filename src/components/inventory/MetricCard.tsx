import { LucideIcon } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { formatCurrency } from '@/lib/inventory-utils';
import { ReactNode } from 'react';

interface MetricCardProps {
  title: string;
  value: number | string;
  icon: LucideIcon;
  iconBgColor: string;
  isCurrency?: boolean;
  filter?: ReactNode;
}

export function MetricCard({ title, value, icon: Icon, iconBgColor, isCurrency = false, filter }: MetricCardProps) {
  const displayValue = isCurrency && typeof value === 'number' ? formatCurrency(value) : value;
  
  return (
    <Card className="p-6 bg-white shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <p className="text-sm font-medium text-stone-600">{title}</p>
        <div 
          className="p-3 rounded-full flex-shrink-0"
          style={{
            background: `linear-gradient(135deg, ${iconBgColor}, ${iconBgColor}dd)`,
            boxShadow: `0 4px 12px ${iconBgColor}40`
          }}
        >
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
      <p className="text-3xl font-extrabold text-stone-900 font-['Space_Grotesk'] mb-3">{displayValue}</p>
      {filter && (
        <div className="pt-3 border-t border-stone-100">
          {filter}
        </div>
      )}
    </Card>
  );
}
