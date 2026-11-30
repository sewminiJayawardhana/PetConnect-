import type { ReactNode } from 'react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  hint?: string;
}

export function StatCard({ title, value, icon, hint }: StatCardProps) {
  return (
    <div className="rounded-2xl border border-[#EAE4D8] bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-[#586A60]">{title}</p>
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E5EFE7] text-[#36745B]">
          {icon}
        </div>
      </div>
      <p className="mt-3 font-heading text-2xl font-bold text-[#24352C]">{value}</p>
      {hint && <p className="mt-1 text-xs text-[#7D8C83]">{hint}</p>}
    </div>
  );
}
