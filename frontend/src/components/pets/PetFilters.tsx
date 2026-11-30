import { RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import type { PetFilterParams } from '@/types/pet.types';

interface PetFiltersProps {
  filters: PetFilterParams;
  onChange: (next: PetFilterParams) => void;
  onReset: () => void;
}

export function PetFilters({ filters, onChange, onReset }: PetFiltersProps) {
  const update = (patch: Partial<PetFilterParams>) => onChange({ ...filters, ...patch });

  return (
    <div className="space-y-5 rounded-2xl border border-[#EAE4D8] bg-white p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-base font-semibold text-[#24352C]">Filter Pets</h2>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 text-xs font-medium text-[#36745B] hover:underline"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      <div className="space-y-2">
        <Label>Pet Type</Label>
        <div className="grid grid-cols-3 gap-1.5">
          {(['ALL', 'DOG', 'CAT'] as const).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => update({ petType: type })}
              className={`rounded-xl border px-2.5 py-2 text-xs font-medium transition ${
                (filters.petType ?? 'ALL') === type
                  ? 'border-[#36745B] bg-[#36745B] text-white'
                  : 'border-[#EAE4D8] bg-[#FAF7F2] text-[#24352C] hover:bg-[#E5EFE7]'
              }`}
            >
              {type === 'ALL' ? 'All' : type === 'DOG' ? 'Dogs' : 'Cats'}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label>Size</Label>
        <div className="grid grid-cols-2 gap-1.5">
          {(['ALL', 'SMALL', 'MEDIUM', 'LARGE'] as const).map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => update({ size })}
              className={`rounded-xl border px-2.5 py-2 text-xs font-medium transition ${
                (filters.size ?? 'ALL') === size
                  ? 'border-[#36745B] bg-[#36745B] text-white'
                  : 'border-[#EAE4D8] bg-[#FAF7F2] text-[#24352C] hover:bg-[#E5EFE7]'
              }`}
            >
              {size === 'ALL' ? 'Any Size' : size.charAt(0) + size.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label>Energy Level</Label>
        <div className="grid grid-cols-2 gap-1.5">
          {(['ALL', 'LOW', 'MEDIUM', 'HIGH'] as const).map((energy) => (
            <button
              key={energy}
              type="button"
              onClick={() => update({ energyLevel: energy })}
              className={`rounded-xl border px-2.5 py-2 text-xs font-medium transition ${
                (filters.energyLevel ?? 'ALL') === energy
                  ? 'border-[#36745B] bg-[#36745B] text-white'
                  : 'border-[#EAE4D8] bg-[#FAF7F2] text-[#24352C] hover:bg-[#E5EFE7]'
              }`}
            >
              {energy === 'ALL' ? 'Any' : energy.charAt(0) + energy.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label>Age Group</Label>
        <select
          value={filters.ageGroup ?? 'ALL'}
          onChange={(e) =>
            update({ ageGroup: e.target.value as PetFilterParams['ageGroup'] })
          }
          className="h-10 w-full rounded-xl border border-[#DDD6C7] bg-white px-3 text-sm text-[#24352C] focus:outline-none focus:ring-2 focus:ring-[#36745B]"
        >
          <option value="ALL">All Ages</option>
          <option value="YOUNG">Puppy / Kitten (&lt; 1 yr)</option>
          <option value="ADULT">Adult (1 – 6 yrs)</option>
          <option value="SENIOR">Senior (6+ yrs)</option>
        </select>
      </div>

      <div className="space-y-2.5 border-t border-[#EAE4D8] pt-4">
        <Label>Lifestyle & Compatibility</Label>
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-[#24352C]">
          <input
            type="checkbox"
            checked={Boolean(filters.apartmentFriendlyOnly)}
            onChange={(e) => update({ apartmentFriendlyOnly: e.target.checked })}
            className="h-4 w-4 rounded border-[#DDD6C7] text-[#36745B] focus:ring-[#36745B]"
          />
          Apartment friendly
        </label>
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-[#24352C]">
          <input
            type="checkbox"
            checked={Boolean(filters.goodWithChildrenOnly)}
            onChange={(e) => update({ goodWithChildrenOnly: e.target.checked })}
            className="h-4 w-4 rounded border-[#DDD6C7] text-[#36745B] focus:ring-[#36745B]"
          />
          Good with children
        </label>
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-[#24352C]">
          <input
            type="checkbox"
            checked={Boolean(filters.goodWithOtherPetsOnly)}
            onChange={(e) => update({ goodWithOtherPetsOnly: e.target.checked })}
            className="h-4 w-4 rounded border-[#DDD6C7] text-[#36745B] focus:ring-[#36745B]"
          />
          Good with other pets
        </label>
      </div>

      <Button variant="outline" className="w-full" onClick={onReset}>
        Reset All Filters
      </Button>
    </div>
  );
}
