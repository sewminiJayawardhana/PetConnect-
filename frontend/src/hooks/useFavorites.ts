import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';

const FAVORITES_PREFIX = 'petconnect_favorites_';

export function useFavorites() {
  const { user } = useAuth();
  const storageKey = `${FAVORITES_PREFIX}${user?.id ?? 'guest'}`;
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      setFavoriteIds(raw ? (JSON.parse(raw) as string[]) : []);
    } catch {
      setFavoriteIds([]);
    }
  }, [storageKey]);

  const isFavorite = useCallback(
    (petId: string) => favoriteIds.includes(petId),
    [favoriteIds]
  );

  const toggleFavorite = useCallback(
    (petId: string, petName?: string) => {
      setFavoriteIds((prev) => {
        const exists = prev.includes(petId);
        const next = exists ? prev.filter((id) => id !== petId) : [...prev, petId];
        localStorage.setItem(storageKey, JSON.stringify(next));
        toast.success(
          exists
            ? `Removed ${petName ?? 'pet'} from favorites`
            : `Saved ${petName ?? 'pet'} to favorites`
        );
        return next;
      });
    },
    [storageKey]
  );

  return { favoriteIds, isFavorite, toggleFavorite };
}
