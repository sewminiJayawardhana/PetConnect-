import type { ReactNode } from 'react';
import { PawPrint } from 'lucide-react';

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#D8D2C5] bg-white px-6 py-14 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E5EFE7] text-[#36745B]">
        {icon ?? <PawPrint className="h-7 w-7" />}
      </div>
      <h3 className="font-heading text-lg font-semibold text-[#24352C]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-[#586A60]">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
