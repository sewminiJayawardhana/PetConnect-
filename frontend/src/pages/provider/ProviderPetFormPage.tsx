import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { PetForm } from '@/components/forms/PetForm';
import { APP_ROUTES } from '@/constants';
import { useAuth } from '@/context/AuthContext';
import type { PetFormValues } from '@/schemas/pet.schema';
import { petService } from '@/services/pet.service';
import type { Pet } from '@/types/pet.types';

export function ProviderPetFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const { user } = useAuth();
  const navigate = useNavigate();
  const [pet, setPet] = useState<Pet | undefined>();
  const [loading, setLoading] = useState(isEdit);

  useEffect(() => {
    if (!id) return;
    petService
      .getPetById(id)
      .then(setPet)
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (values: PetFormValues) => {
    if (!user) return;
    if (isEdit && id) {
      await petService.updatePet(id, values);
      toast.success('Pet listing updated');
    } else {
      await petService.createPet(values, user.id, user.organizationName ?? user.name);
      toast.success('New pet listing published!');
    }
    navigate(APP_ROUTES.PROVIDER_PETS);
  };

  if (loading) return <p className="text-sm text-[#586A60]">Loading pet details...</p>;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link
          to={APP_ROUTES.PROVIDER_PETS}
          className="mb-2 inline-flex items-center gap-1.5 text-sm font-medium text-[#586A60] hover:text-[#36745B]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Manage Pets
        </Link>
        <h1 className="font-heading text-2xl font-bold text-[#24352C]">
          {isEdit ? `Edit ${pet?.name ?? 'Pet'}` : 'Add a New Pet Listing'}
        </h1>
      </div>

      <PetForm
        initialPet={pet}
        onSubmit={handleSubmit}
        submitLabel={isEdit ? 'Save Changes' : 'Publish Pet Listing'}
      />
    </div>
  );
}
