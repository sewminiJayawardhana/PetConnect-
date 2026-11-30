import { Calendar, Heart, MapPin, PawPrint, Ruler, Sparkles, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { PET_SIZE_LABELS, PET_TYPE_LABELS } from '@/constants';
import { useFavorites } from '@/hooks/useFavorites';
import type { Pet } from '@/types/pet.types';
import { formatPetAge } from '@/utils/formatters';

interface PetCardProps {
  pet: Pet;
  compatibilityScore?: number;
  matchingReasons?: string[];
  variant?: 'browse' | 'match';
}

export function PetCard({
  pet,
  compatibilityScore,
  matchingReasons,
  variant = 'browse',
}: PetCardProps) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const favored = isFavorite(pet.petId);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#EAE4D8] bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-[4/3] overflow-hidden bg-[#FAF7F2]">
        <Link to={`/pets/${pet.petId}`} className="block h-full w-full">
          <img
            src={pet.images[0]}
            alt={`${pet.name} - ${pet.breed}`}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
        </Link>

        {typeof compatibilityScore === 'number' ? (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#36745B] px-3 py-1 text-xs font-semibold text-white shadow">
            <Sparkles className="h-3.5 w-3.5" />
            {compatibilityScore}% Match
          </span>
        ) : (
          <span className="absolute bottom-3 left-3 rounded-full bg-[#E5EFE7]/95 px-3 py-1 text-xs font-semibold text-[#24352C] backdrop-blur-xs">
            {PET_TYPE_LABELS[pet.petType]}
          </span>
        )}

        <button
          type="button"
          onClick={() => toggleFavorite(pet.petId, pet.name)}
          aria-label={favored ? `Remove ${pet.name} from favorites` : `Save ${pet.name} to favorites`}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#24352C] shadow-sm transition hover:bg-white"
        >
          <Heart className={`h-4 w-4 ${favored ? 'fill-[#F4A261] text-[#F4A261]' : ''}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <Link
              to={`/pets/${pet.petId}`}
              className="font-heading text-lg font-bold text-[#24352C] hover:text-[#36745B]"
            >
              {pet.name}
            </Link>
            <p className="text-xs text-[#586A60]">
              {PET_TYPE_LABELS[pet.petType]} · {pet.breed}
            </p>
          </div>
          {pet.adoptionStatus !== 'AVAILABLE' && (
            <Badge variant={pet.adoptionStatus === 'ADOPTED' ? 'default' : 'warning'}>
              {pet.adoptionStatus === 'ADOPTED' ? 'Adopted' : 'Pending'}
            </Badge>
          )}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-y-1.5 text-xs text-[#586A60]">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-[#36745B]" />
            {formatPetAge(pet.ageMonths)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Ruler className="h-3.5 w-3.5 text-[#36745B]" />
            {PET_SIZE_LABELS[pet.size]}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-[#36745B]" />
            {pet.location}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Zap className="h-3.5 w-3.5 text-[#36745B]" />
            {pet.energyLevel.charAt(0) + pet.energyLevel.slice(1).toLowerCase()} Energy
          </span>
        </div>

        {pet.apartmentFriendly === 'YES' && (
          <div className="mt-3">
            <Badge variant="soft">Apartment Friendly</Badge>
          </div>
        )}

        {matchingReasons && matchingReasons.length > 0 && (
          <ul className="mt-3 space-y-1 rounded-xl bg-[#FAF7F2] p-2.5 text-xs text-[#24352C]">
            {matchingReasons.map((reason) => (
              <li key={reason} className="flex items-start gap-1.5">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#36745B]" />
                <span>{reason}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto flex gap-2 pt-4">
          {variant === 'match' ? (
            <>
              <Button variant="outline" size="sm" className="flex-1" asChild>
                <Link to={`/pets/${pet.petId}`}>View Details</Link>
              </Button>
              <Button size="sm" className="flex-1" asChild>
                <Link to={`/pets/${pet.petId}/apply`}>
                  <PawPrint className="h-3.5 w-3.5" />
                  Adopt Me
                </Link>
              </Button>
            </>
          ) : (
            <Button variant="soft" className="w-full" asChild>
              <Link to={`/pets/${pet.petId}`}>
                <PawPrint className="h-4 w-4" />
                View & Adopt
              </Link>
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
