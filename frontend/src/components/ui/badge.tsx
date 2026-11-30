import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-[#36745B] text-white',
        soft: 'bg-[#E5EFE7] text-[#24352C]',
        warm: 'bg-[#FEF0E4] text-[#9A4E12]',
        outline: 'border border-[#D8D2C5] text-[#24352C] bg-white',
        warning: 'bg-amber-100 text-amber-800',
        danger: 'bg-red-100 text-red-800',
        neutral: 'bg-stone-100 text-stone-700',
      },
    },
    defaultVariants: {
      variant: 'soft',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
