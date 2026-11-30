import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { AdoptionStatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/button';
import { petService } from '@/services/pet.service';
import type { Pet } from '@/types/pet.types';

export function AdminPetsPage() {
  const [pets, setPets] = useState<Pet[]>([]);

  const load = () => petService.getPets().then(setPets);

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (pet: Pet) => {
    await petService.deletePet(pet.petId);
    toast.success(`Removed listing for ${pet.name}`);
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-[#24352C]">Pet Listing Management</h1>
        <p className="text-sm text-[#586A60]">{pets.length} total listings across providers</p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#EAE4D8] bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#EAE4D8] bg-[#FAF7F2] text-xs uppercase text-[#586A60]">
            <tr>
              <th className="px-4 py-3">Pet</th>
              <th className="px-4 py-3">Provider</th>
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAE4D8]">
            {pets.map((p) => (
              <tr key={p.petId}>
                <td className="px-4 py-3 font-semibold text-[#24352C]">
                  <Link to={`/pets/${p.petId}`} className="hover:text-[#36745B]">
                    {p.name} ({p.breed})
                  </Link>
                </td>
                <td className="px-4 py-3 text-[#586A60]">{p.providerName ?? p.providerId}</td>
                <td className="px-4 py-3 text-[#586A60]">{p.location}</td>
                <td className="px-4 py-3">
                  <AdoptionStatusBadge status={p.adoptionStatus} />
                </td>
                <td className="px-4 py-3 text-right">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-red-600 hover:bg-red-50"
                    onClick={() => handleDelete(p)}
                    aria-label={`Remove ${p.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
