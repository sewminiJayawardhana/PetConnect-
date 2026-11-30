import { useEffect, useState } from 'react';
import { Pencil, PlusCircle, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { AdoptionStatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/button';
import { APP_ROUTES } from '@/constants';
import { useAuth } from '@/context/AuthContext';
import { petService } from '@/services/pet.service';
import type { Pet } from '@/types/pet.types';
import { formatAdoptionFee, formatPetAge } from '@/utils/formatters';

export function ProviderPetsPage() {
  const { user } = useAuth();
  const [pets, setPets] = useState<Pet[]>([]);

  const load = () => {
    if (!user) return;
    petService.getProviderPets(user.id).then(setPets);
  };

  useEffect(() => {
    load();
  }, [user?.id]);

  const handleDelete = async (petId: string, name: string) => {
    await petService.deletePet(petId);
    toast.success(`Removed ${name}`);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#24352C]">Manage Pet Listings</h1>
          <p className="text-sm text-[#586A60]">{pets.length} total pets listed</p>
        </div>
        <Button asChild>
          <Link to={APP_ROUTES.PROVIDER_NEW_PET}>
            <PlusCircle className="h-4 w-4" />
            Add New Pet
          </Link>
        </Button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#EAE4D8] bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#EAE4D8] bg-[#FAF7F2] text-xs uppercase text-[#586A60]">
            <tr>
              <th className="px-4 py-3">Pet</th>
              <th className="px-4 py-3">Breed / Age</th>
              <th className="px-4 py-3">Fee</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAE4D8]">
            {pets.map((pet) => (
              <tr key={pet.petId} className="hover:bg-[#FAF7F2]/60">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={pet.images[0]}
                      alt={pet.name}
                      className="h-11 w-11 rounded-xl object-cover"
                    />
                    <div>
                      <p className="font-semibold text-[#24352C]">{pet.name}</p>
                      <p className="text-xs text-[#586A60]">{pet.location}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-[#586A60]">
                  {pet.breed} · {formatPetAge(pet.ageMonths)}
                </td>
                <td className="px-4 py-3">{formatAdoptionFee(pet.adoptionFee)}</td>
                <td className="px-4 py-3">
                  <AdoptionStatusBadge status={pet.adoptionStatus} />
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <Button variant="outline" size="sm" asChild>
                      <Link to={`/provider/pets/${pet.petId}/edit`}>
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </Link>
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(pet.petId, pet.name)}
                      aria-label={`Delete ${pet.name}`}
                      className="text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
