import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, Info, Pencil, RotateCcw, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState } from '@/components/common/EmptyState';
import { PetCard } from '@/components/pets/PetCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { APP_ROUTES } from '@/constants';
import { recommendationService } from '@/services/recommendation.service';
import type {
  LifestyleQuestionnaireInput,
  PetRecommendation,
  RecommendationResult,
} from '@/types/recommendation.types';

const FALLBACK_INPUT: LifestyleQuestionnaireInput = {
  preferredPetType: 'ANY',
  preferredAgeRange: 'ANY',
  preferredSize: 'ANY',
  homeType: 'APARTMENT',
  preferredEnergyLevel: 'MEDIUM',
  previousExperience: 'BEGINNER',
  hasChildren: false,
  hasOtherPets: false,
  dailyTimeAvailableHours: 2,
  preferredGroomingLevel: 'LOW',
};

export function RecommendationsPage() {
  const savedInput = recommendationService.getSavedQuestionnaire() ?? FALLBACK_INPUT;
  const [matches, setMatches] = useState<PetRecommendation[]>([]);
  const [source, setSource] = useState<RecommendationResult['source']>('mock');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [minScore, setMinScore] = useState<number>(0);
  const [petTypeFilter, setPetTypeFilter] = useState<'ALL' | 'DOG' | 'CAT'>('ALL');
  const [apartmentOnly, setApartmentOnly] = useState(false);

  const loadRecommendations = useCallback(() => {
    setLoading(true);
    setError(null);
    recommendationService
      .getRecommendations(savedInput)
      .then((res) => {
        setMatches(res.recommendations);
        setSource(res.source);
      })
      .catch(() => {
        setError('Unable to load personalized recommendations right now. Please try again.');
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadRecommendations();
  }, [loadRecommendations]);

  const filteredMatches = useMemo(() => {
    return matches.filter((m) => {
      if (m.compatibilityScore < minScore) return false;
      if (petTypeFilter !== 'ALL' && m.pet.petType !== petTypeFilter) return false;
      if (apartmentOnly && m.pet.apartmentFriendly !== 'YES') return false;
      return true;
    });
  }, [matches, minScore, petTypeFilter, apartmentOnly]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-3xl font-bold text-[#24352C]">
            Top Pet Matches For You
          </h1>
          <p className="mt-1 text-sm text-[#586A60]">
            Ranked based on your lifestyle and preferences.
          </p>
        </div>
        {!loading && !error && (
          <Badge variant={source === 'ml-service' ? 'default' : 'soft'}>
            <Sparkles className="h-3.5 w-3.5" />
            {source === 'ml-service'
              ? 'ML Similarity Ranking'
              : source === 'rule-based-fallback'
                ? 'Rule-Based Fallback'
                : 'Demo Matching'}
          </Badge>
        )}
      </div>

      {/* Preferences Summary Bar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D5E6D9] bg-[#E5EFE7]/70 px-4 py-3 text-xs text-[#24352C]">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-semibold">Your Preferences:</span>
          <span>Pet: {savedInput.preferredPetType}</span>
          <span>
            · Home: {savedInput.homeType === 'APARTMENT' ? 'Apartment' : 'House w/ Garden'}
          </span>
          <span>· Energy: {savedInput.preferredEnergyLevel}</span>
          <span>· Experience: {savedInput.previousExperience}</span>
        </div>
        <Button variant="outline" size="sm" asChild>
          <Link to={APP_ROUTES.FIND_MY_PET}>
            <Pencil className="h-3.5 w-3.5" />
            Edit Preferences
          </Link>
        </Button>
      </div>

      {/* Advisory Disclaimer */}
      <div className="mb-6 flex items-start gap-2.5 rounded-2xl border border-[#F4A261]/40 bg-[#FEF7EF] px-4 py-3 text-xs text-[#7D4110]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#F4A261]" />
        <p>
          <strong>Advisory Notice:</strong> Compatibility scores are recommendation estimates to
          help you discover suitable pets—not a guarantee of adoption approval or outcome. The
          final adoption decision is always made by the pet provider.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        <aside className="self-start space-y-5 rounded-2xl border border-[#EAE4D8] bg-white p-5">
          <h2 className="font-heading text-base font-semibold text-[#24352C]">Filter Matches</h2>

          <div className="space-y-2 text-sm">
            <p className="text-xs font-semibold text-[#586A60]">Compatibility</p>
            {[
              { label: 'All Matches', val: 0 },
              { label: 'Highly Compatible (80%+)', val: 80 },
              { label: 'Moderate+ (60%+)', val: 60 },
            ].map((opt) => (
              <label key={opt.val} className="flex cursor-pointer items-center gap-2 text-xs">
                <input
                  type="radio"
                  name="minScore"
                  checked={minScore === opt.val}
                  onChange={() => setMinScore(opt.val)}
                  className="text-[#36745B]"
                />
                {opt.label}
              </label>
            ))}
          </div>

          <div className="space-y-2 text-sm">
            <p className="text-xs font-semibold text-[#586A60]">Animal Type</p>
            {(['ALL', 'DOG', 'CAT'] as const).map((t) => (
              <label key={t} className="flex cursor-pointer items-center gap-2 text-xs">
                <input
                  type="radio"
                  name="petType"
                  checked={petTypeFilter === t}
                  onChange={() => setPetTypeFilter(t)}
                />
                {t === 'ALL' ? 'All' : t === 'DOG' ? 'Dogs' : 'Cats'}
              </label>
            ))}
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs text-[#24352C]">
            <input
              type="checkbox"
              checked={apartmentOnly}
              onChange={(e) => setApartmentOnly(e.target.checked)}
            />
            Apartment friendly only
          </label>

          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={() => {
              setMinScore(0);
              setPetTypeFilter('ALL');
              setApartmentOnly(false);
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Filters
          </Button>
        </aside>

        <div>
          <p className="mb-4 text-sm font-medium text-[#586A60]">
            {loading
              ? 'Calculating matches...'
              : error
                ? 'Could not load matches'
                : `${filteredMatches.length} Pet Matches Found`}
          </p>

          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-96 rounded-2xl" />
              ))}
            </div>
          ) : error ? (
            <EmptyState
              icon={<AlertCircle className="h-7 w-7 text-red-500" />}
              title="Recommendation Request Failed"
              description={error}
              action={<Button onClick={loadRecommendations}>Try Again</Button>}
            />
          ) : filteredMatches.length === 0 ? (
            <EmptyState
              title="No matches under these filters"
              description="Try adjusting your minimum compatibility threshold or editing your preferences."
              action={
                <Button
                  onClick={() => {
                    setMinScore(0);
                    setPetTypeFilter('ALL');
                    setApartmentOnly(false);
                  }}
                >
                  Show All Matches
                </Button>
              }
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {filteredMatches.map((rec) => (
                <PetCard
                  key={rec.pet.petId}
                  pet={rec.pet}
                  compatibilityScore={rec.compatibilityScore}
                  matchingReasons={rec.matchingReasons}
                  variant="match"
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
