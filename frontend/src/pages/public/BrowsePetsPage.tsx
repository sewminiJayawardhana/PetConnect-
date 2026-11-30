import { useEffect, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { PetCard } from '@/components/pets/PetCard';
import { PetFilters } from '@/components/pets/PetFilters';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { petService } from '@/services/pet.service';
import type { Pet, PetFilterParams } from '@/types/pet.types';

const DEFAULT_FILTERS: PetFilterParams = {
  search: '',
  petType: 'ALL',
  size: 'ALL',
  energyLevel: 'ALL',
  ageGroup: 'ALL',
  apartmentFriendlyOnly: false,
  goodWithChildrenOnly: false,
  goodWithOtherPetsOnly: false,
  status: 'AVAILABLE',
  sortBy: 'newest',
};

export function BrowsePetsPage() {
  const [filters, setFilters] = useState<PetFilterParams>(DEFAULT_FILTERS);
  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      petService
        .getPets(filters)
        .then(setPets)
        .finally(() => setLoading(false));
    }, 150);
    return () => clearTimeout(timer);
  }, [filters]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#24352C] sm:text-3xl">
            Browse Adoptable Pets
          </h1>
          <p className="mt-1 text-sm text-[#586A60]">
            {loading ? 'Searching pets...' : `${pets.length} pets available for adoption`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7D8C83]" />
            <Input
              value={filters.search ?? ''}
              onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
              placeholder="Search name, breed, city..."
              className="pl-9"
            />
          </div>
          <select
            value={filters.sortBy ?? 'newest'}
            onChange={(e) =>
              setFilters((f) => ({
                ...f,
                sortBy: e.target.value as PetFilterParams['sortBy'],
              }))
            }
            aria-label="Sort pets"
            className="h-10 rounded-xl border border-[#DDD6C7] bg-white px-3 text-sm text-[#24352C]"
          >
            <option value="newest">Newest Listed</option>
            <option value="age_asc">Youngest First</option>
            <option value="fee_asc">Adoption Fee: Low to High</option>
            <option value="fee_desc">Adoption Fee: High to Low</option>
          </select>
          <Button
            variant="outline"
            className="lg:hidden"
            onClick={() => setMobileFiltersOpen(true)}
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
          </Button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[270px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-24">
            <PetFilters
              filters={filters}
              onChange={setFilters}
              onReset={() => setFilters(DEFAULT_FILTERS)}
            />
          </div>
        </aside>

        {mobileFiltersOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-black/40"
              onClick={() => setMobileFiltersOpen(false)}
            />
            <div className="relative z-10 h-full w-80 overflow-y-auto bg-[#FAF7F2] p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="font-heading text-base font-semibold">Filters</span>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="rounded-lg p-1"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <PetFilters
                filters={filters}
                onChange={setFilters}
                onReset={() => setFilters(DEFAULT_FILTERS)}
              />
            </div>
          </div>
        )}

        <div>
          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-80 w-full rounded-2xl" />
              ))}
            </div>
          ) : pets.length === 0 ? (
            <EmptyState
              title="No pets match your filters"
              description="Try adjusting your search keywords or resetting the filter criteria."
              action={
                <Button onClick={() => setFilters(DEFAULT_FILTERS)}>Reset Filters</Button>
              }
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {pets.map((pet) => (
                <PetCard key={pet.petId} pet={pet} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
