import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, PawPrint } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { APP_ROUTES } from '@/constants';
import { useAuth } from '@/context/AuthContext';
import {
  adoptionApplicationSchema,
  type AdoptionApplicationFormValues,
} from '@/schemas/adoption.schema';
import { adoptionService } from '@/services/adoption.service';
import { petService } from '@/services/pet.service';
import type { Pet } from '@/types/pet.types';

export function AdoptionApplicationPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [pet, setPet] = useState<Pet | undefined>();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AdoptionApplicationFormValues>({
    resolver: zodResolver(adoptionApplicationSchema),
    defaultValues: {
      phone: user?.phone ?? '',
      location: user?.location ?? '',
      homeType: 'APARTMENT',
      hasChildren: false,
      hasOtherPets: false,
      reasonForAdoption: '',
      experienceNotes: '',
      agreeToTerms: false,
    },
  });

  useEffect(() => {
    if (!id) return;
    petService
      .getPetById(id)
      .then(setPet)
      .finally(() => setLoading(false));
  }, [id]);

  const onSubmit = async (values: AdoptionApplicationFormValues) => {
    if (!pet || !user) return;
    setSubmitting(true);
    try {
      await adoptionService.submitApplication(pet, user, values);
      toast.success(`Application submitted for ${pet.name}!`);
      navigate(APP_ROUTES.MY_APPLICATIONS);
    } catch {
      toast.error('Could not submit application. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="mx-auto max-w-3xl px-4 py-12 text-sm text-[#586A60]">Loading...</div>;
  }

  if (!pet) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-lg font-semibold">Pet not found.</p>
        <Button className="mt-4" asChild>
          <Link to={APP_ROUTES.PETS}>Browse Pets</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <Link
        to={`/pets/${pet.petId}`}
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-[#586A60] hover:text-[#36745B]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to {pet.name}&apos;s profile
      </Link>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <img
              src={pet.images[0]}
              alt={pet.name}
              className="h-16 w-16 rounded-2xl object-cover"
            />
            <div>
              <CardTitle>Adoption Application for {pet.name}</CardTitle>
              <CardDescription>
                {pet.breed} · {pet.location}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="phone">Phone Number</Label>
                <Input id="phone" placeholder="+94 77 123 4567" {...register('phone')} />
                {errors.phone && <p className="text-xs text-red-600">{errors.phone.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="location">Your City / District</Label>
                <Input id="location" placeholder="Colombo" {...register('location')} />
                {errors.location && (
                  <p className="text-xs text-red-600">{errors.location.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="homeType">Home Type</Label>
              <select
                id="homeType"
                {...register('homeType')}
                className="h-10 w-full rounded-xl border border-[#DDD6C7] bg-white px-3 text-sm text-[#24352C]"
              >
                <option value="APARTMENT">Apartment</option>
                <option value="HOUSE_WITH_GARDEN">House with Garden</option>
              </select>
            </div>

            <div className="flex flex-wrap gap-6 pt-1">
              <label className="flex items-center gap-2 text-sm text-[#24352C]">
                <input type="checkbox" {...register('hasChildren')} />
                Children live at home
              </label>
              <label className="flex items-center gap-2 text-sm text-[#24352C]">
                <input type="checkbox" {...register('hasOtherPets')} />
                Other pets live at home
              </label>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reasonForAdoption">Why would you like to adopt {pet.name}?</Label>
              <Textarea
                id="reasonForAdoption"
                placeholder="Tell the provider about your home environment and why you're excited to adopt..."
                {...register('reasonForAdoption')}
              />
              {errors.reasonForAdoption && (
                <p className="text-xs text-red-600">{errors.reasonForAdoption.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="experienceNotes">Pet Care Experience &amp; Daily Routine</Label>
              <Textarea
                id="experienceNotes"
                placeholder="Describe your daily schedule and any past experience caring for pets..."
                {...register('experienceNotes')}
              />
              {errors.experienceNotes && (
                <p className="text-xs text-red-600">{errors.experienceNotes.message}</p>
              )}
            </div>

            <label className="flex items-start gap-2.5 rounded-xl bg-[#FAF7F2] p-3.5 text-xs text-[#24352C]">
              <input type="checkbox" {...register('agreeToTerms')} className="mt-0.5" />
              <span>
                I confirm that the information provided is accurate and understand that the final
                adoption decision is made by the pet provider.
              </span>
            </label>
            {errors.agreeToTerms && (
              <p className="text-xs text-red-600">{errors.agreeToTerms.message}</p>
            )}

            <Button type="submit" size="lg" className="w-full" disabled={submitting}>
              <PawPrint className="h-4 w-4" />
              {submitting ? 'Submitting Application...' : 'Submit Adoption Application'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
