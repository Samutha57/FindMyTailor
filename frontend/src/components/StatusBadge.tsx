import React from 'react';
import { cn } from '@/lib/utils';
import {
  Clock,
  CheckCircle2,
  XCircle,
  Scissors,
  Ruler,
  Layers,
  Sparkles,
  PackageCheck,
  ShieldCheck,
} from 'lucide-react';

interface StatusBadgeProps {
  status: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

const statusConfig: Record<
  string,
  { label: string; color: string; icon: React.ComponentType<{ className?: string }> }
> = {
  ORDER_PLACED: {
    label: 'Order Placed',
    color: 'bg-[#FDF5CE] text-[#8A4E00] border-[#E8CE63]',
    icon: Clock,
  },
  ACCEPTED: {
    label: 'Accepted',
    color: 'bg-[#FDF5CE] text-[#373312] border-[#ECD578]',
    icon: CheckCircle2,
  },
  MEASUREMENT: {
    label: 'Measurement',
    color: 'bg-[#F8DC62]/55 text-[#766B38] border-[#ECD578]',
    icon: Ruler,
  },
  CUTTING: {
    label: 'Cutting',
    color: 'bg-[#FFF2E0] text-[#5B5129] border-[#F2CB88]',
    icon: Scissors,
  },
  STITCHING: {
    label: 'Stitching',
    color: 'bg-[#F8DC62]/70 text-[#5C4008] border-[#F0B95E]',
    icon: Layers,
  },
  FINISHING: {
    label: 'Finishing',
    color: 'bg-[#FCEAD2] text-[#62481E] border-[#F4C484]',
    icon: Sparkles,
  },
  QUALITY_CHECK: {
    label: 'Quality Check',
    color: 'bg-[#FFF0D6] text-[#8A4E00] border-[#F4C484]',
    icon: ShieldCheck,
  },
  READY_FOR_PICKUP: {
    label: 'Ready for Pickup',
    color: 'bg-[#FFE4C2] text-[#9A4700] border-[#FFA33D]',
    icon: PackageCheck,
  },
  COMPLETED: {
    label: 'Completed',
    color: 'bg-[#373312] text-white border-[#373312]',
    icon: CheckCircle2,
  },
  REJECTED: {
    label: 'Rejected',
    color: 'bg-[#FDF2F2] text-[#8B3232] border-[#EBCACA]',
    icon: XCircle,
  },
};

export default function StatusBadge({ status, className, size = 'md' }: StatusBadgeProps) {
  const config = statusConfig[status] || {
    label: status.replace(/_/g, ' '),
    color: 'bg-[#FDF5CE] text-[#373312] border-[#E8DFC0]',
    icon: Clock,
  };

  const Icon = config.icon;

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5',
    lg: 'text-sm px-3.5 py-1.5 gap-2',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center font-medium rounded-full border whitespace-nowrap',
        config.color,
        sizeClasses[size],
        className
      )}
    >
      <Icon className={cn(size === 'sm' ? 'w-3 h-3' : size === 'lg' ? 'w-4 h-4' : 'w-3.5 h-3.5')} />
      <span>{config.label}</span>
    </span>
  );
}
