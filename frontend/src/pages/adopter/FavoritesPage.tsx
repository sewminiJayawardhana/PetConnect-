import { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState } from '@/components/common/EmptyState';
import { PetCard } from '@/components/pets/PetCard';
import { Button } from '@/components/ui/button';
import { APP_ROUTES } from '@/constants';
import { useFavorites } from '@/hooks/useFavorites';
import { petService } from '@/services/pet.service';
import type { Pet } from '@/types/pet.types';

export function FavoritesPage() {
  const { favoriteIds } = useFavorites();
  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    petService
      .getPets()
      .then((all) => setPets(all.filter((p) => favoriteIds.includes(p.petId))))
      .finally(() => setLoading(false));
  }, [favoriteIds]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="font-heading text-2xl font-bold text-[#24352C] sm:text-3xl">
          Saved Favorites
        </h1>
        <p className="mt-1 text-sm text-[#586A60]">
          Pets you have bookmarked to revisit or apply for.
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-[#586A60]">Loading saved pets...</p>
      ) : pets.length === 0 ? (
        <EmptyState
          icon={<Heart className="h-7 w-7" />}
          title="No saved pets yet"
          description="Tap the heart icon on any pet card to save your favorites here."
          action={
            <Button asChild>
              <Link to={APP_ROUTES.PETS}>Browse Pets</Link>
            </Button>
          }
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {pets.map((pet) => (
            <PetCard key={pet.petId} pet={pet} />
          ))}
        </div>
      )}
    </div>
  );
}
